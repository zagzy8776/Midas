import { PrismaClient } from "@prisma/client";
import * as cheerio from "cheerio";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import dns from "node:dns";

// Neon's pooler advertises AAAA first; this host has no IPv6 route to AWS.
dns.setDefaultResultOrder("ipv4first");

// Prisma itself loads .env, but keep an explicit fallback for ts-node CLI runs.
if (!process.env.DATABASE_URL) {
  try {
    for (const line of readFileSync(resolve(process.cwd(), ".env"), "utf8").split(/\r?\n/)) {
      const match = line.match(/^DATABASE_URL=(.*)$/);
      if (match) process.env.DATABASE_URL = match[1].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* no local .env */
  }
}

/**
 * Midas add-only catalogue importer for the five requested fashion retailers.
 *
 * Safety contract (kept from import-midas-retailers.ts):
 * - Never updates or deletes an existing Product.
 * - Supplier URLs/SKUs are not persisted; products are branded as Midas.
 * - A product is skipped when its normalized name already exists.
 *
 * Usage (DATABASE_URL must be set):
 *   npx ts-node src/lib/bots/catalog/scrape-midas-fashion.ts --dry-run --per-site 10
 */

const RETAILERS = [
  "https://www.fashionnova.com",
  "https://www.rainbowshops.com",
  "https://www.shopcider.com",
  "https://www.boohoo.com",
  "https://www.asos.com",
] as const;

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 MidasCatalogIndexer/1.0";
const DEFAULT_DELAY_MS = 1800;
const DEFAULT_PER_SITE = 250;
const DEFAULT_TOTAL_LIMIT = 1000;
const MAX_SITEMAPS_PER_HOST = 100;
const MAX_PRODUCT_URLS_PER_HOST = 10000;
const FETCH_TIMEOUT_MS = 12000;

type ProductCandidate = {
  name: string;
  description: string | null;
  price: number;
  currency: string;
  images: string[];
  category: string;
  gender: string;
  url: string;
};

type Options = {
  dryRun: boolean;
  perSite: number;
  totalLimit: number;
  delayMs: number;
  sites: string[];
};

type RunStats = {
  discovered: number;
  imported: number;
  duplicates: number;
  rejected: number;
  errors: string[];
  bySite: Record<string, { discovered: number; imported: number; duplicates: number; rejected: number; error: string | null }>;
};


const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseOptions(argv: string[]): Options {
  const flagValue = (name: string): string | undefined => {
    const index = argv.indexOf(name);
    return index >= 0 ? argv[index + 1] : undefined;
  };
  const positiveInt = (value: string | undefined, fallback: number): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
  };

  const sitesValue = flagValue("--site");
  const sites = sitesValue
    ? sitesValue.split(",").map((value) => value.trim().toLowerCase()).filter(Boolean)
    : [];

  return {
    dryRun: argv.includes("--dry-run"),
    perSite: positiveInt(flagValue("--per-site"), DEFAULT_PER_SITE),
    totalLimit: positiveInt(flagValue("--limit"), DEFAULT_TOTAL_LIMIT),
    delayMs: positiveInt(flagValue("--delay"), DEFAULT_DELAY_MS),
    sites,
  };
}

function optionLabel(name: string, domain: string): boolean {
  return !name || domain.includes(name) || domain.split(".")[0].includes(name);
}

function normalizedName(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function absoluteUrl(value: string, base: string): string | null {
  try {
    const url = new URL(value, base);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

async function getText(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "user-agent": USER_AGENT,
        accept: "text/html,application/xhtml+xml,application/xml,text/xml;q=0.9,*/*;q=0.8",
        "accept-language": "en-US,en;q=0.9",
      },
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "follow",
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

function readRobots(robots: string): { disallowed: string[]; sitemaps: string[] } {
  const disallowed: string[] = [];
  const sitemaps: string[] = [];
  let generic = false;

  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const agent = line.match(/^user-agent:\s*(.+)$/i);
    if (agent) {
      generic = agent[1].trim() === "*";
      continue;
    }
    const disallow = line.match(/^disallow:\s*(.*)$/i);
    if (generic && disallow && disallow[1]) disallowed.push(disallow[1].trim());
    const sitemap = line.match(/^sitemap:\s*(\S+)/i);
    if (sitemap) sitemaps.push(sitemap[1]);
  }

  return { disallowed, sitemaps };
}

/** Literal prefix rules only; wildcard-heavy rules are intentionally ignored. */
function isDisallowed(url: string, rules: string[]): boolean {
  let path: string;
  try {
    path = new URL(url).pathname;
  } catch {
    return true;
  }
  return rules.some((rule) => {
    const clean = rule.split("*")[0].replace(/\$$/, "");
    return clean.length > 1 && path.startsWith(clean);
  });
}

function looksLikeProductUrl(url: string): boolean {
  const path = new URL(url).pathname;
  if (/\/(products?|product|goods|p)(?:\/|$)/i.test(path)) return true;
  if (/\/(?:pd|dp|prd)\/[a-z0-9-]+/i.test(path)) return true;
  // Boohoo PDPs are top-level *.html paths, e.g. /womens-dress-ABC123.html.
  if (/boohoo\.com\//i.test(url) && /\/[^/]+-[A-Z0-9]{6,}\.html$/i.test(path)) return true;
  return false;
}

async function discoverSitemapUrls(origin: string, sitemaps: string[]): Promise<string[]> {
  const candidates = new Set<string>();
  for (const sitemap of sitemaps) {
    const absolute = absoluteUrl(sitemap, origin);
    if (absolute) candidates.add(absolute);
  }
  for (const fallback of ["/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml"]) {
    candidates.add(new URL(fallback, origin).toString());
  }
  const ordered = [...candidates].sort((a, b) => {
    const aProduct = /product/i.test(a) ? 0 : 1;
    const bProduct = /product/i.test(b) ? 0 : 1;
    return aProduct - bProduct;
  });
  return ordered.slice(0, MAX_SITEMAPS_PER_HOST);
}

async function sitemapProductUrls(
  sitemapUrl: string,
  found: Set<string>,
  delayMs: number,
  depth = 0,
  visited = new Set<string>(),
): Promise<void> {
  if (depth > 3 || visited.has(sitemapUrl) || found.size >= MAX_PRODUCT_URLS_PER_HOST) return;
  visited.add(sitemapUrl);

  const xml = await getText(sitemapUrl, 30000);
  if (!xml) return;

  const $ = cheerio.load(xml, { xmlMode: true });
  const allLocs = $("loc").map((_, el) => $(el).text().trim()).get();
  const children = allLocs.filter((loc) => /sitemap|\.xml(\?|$)/i.test(loc));
  const pageLocs = allLocs.filter((loc) => !children.includes(loc));
  for (const value of pageLocs) {
    const absolute = absoluteUrl(value, sitemapUrl);
    if (absolute && looksLikeProductUrl(absolute)) found.add(absolute);
  }
  if (children.length > 0) {
    for (const child of children.slice(0, MAX_SITEMAPS_PER_HOST)) {
      const absolute = absoluteUrl(child, sitemapUrl);
      if (!absolute) continue;
      await sitemapProductUrls(absolute, found, delayMs, depth + 1, visited);
      await sleep(delayMs);
      if (found.size >= MAX_PRODUCT_URLS_PER_HOST) break;
    }
    return;
  }
}

function flattenJsonLd(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  if (!value || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  const graph = Array.isArray(object["@graph"]) ? object["@graph"] : [];
  const variants = Array.isArray(object.hasVariant) ? object.hasVariant : [];
  return [object, ...flattenJsonLd(graph), ...flattenJsonLd(variants)];
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function inferGender(text: string): string {
  const lower = text.toLowerCase();
  if (/\bmen['’]?s\b|\bmenswear\b|\bman\b/.test(lower)) return "Men";
  if (/\bwomen['’]?s\b|\bwomenswear\b|\bladies\b|\bwoman\b/.test(lower)) return "Women";
  return "Unisex";
}

function parseProduct(html: string, url: string, site: string): ProductCandidate | null {
  const $ = cheerio.load(html);
  const nodes: Record<string, unknown>[] = [];

  for (const block of $('script[type="application/ld+json"]').toArray()) {
    try {
      nodes.push(...flattenJsonLd(JSON.parse($(block).text())));
    } catch {
      /* malformed JSON-LD is ignored */
    }
  }

  const product = nodes.find((node) => {
    const type = node["@type"];
    return (Array.isArray(type) ? type : [type]).some((item) => String(item).toLowerCase() === "product");
  });
  if (!product) return null;

  const name = firstString(
    product.name,
    $("h1").first().text(),
    $('meta[property="og:title"]').attr("content"),
  );
  if (!name || name.length < 2) return null;

  const offersValue = product.offers;
  const offers = Array.isArray(offersValue) ? offersValue[0] : offersValue;
  const offer = offers && typeof offers === "object" ? (offers as Record<string, unknown>) : {};
  const priceSpecification = offer.priceSpecification as Record<string, unknown> | undefined;
  const metaPrice =
    $('meta[property="product:price:amount"]').attr("content") ||
    $('meta[property="og:price:amount"]').attr("content") ||
    $('meta[itemprop="price"]').attr("content") ||
    $("[itemprop='price']").first().attr("content");
  const embeddedPrice = html.match(/"price"\s*:\s*\{\s*"current"\s*:\s*\{\s*"value"\s*:\s*([0-9.]+)/i);
  const rawPrice = Number(offer.price ?? priceSpecification?.price ?? metaPrice ?? embeddedPrice?.[1]);
  if (!Number.isFinite(rawPrice) || rawPrice <= 0 || rawPrice > 1000000) return null;
  const currency = (
    firstString(
      offer.priceCurrency,
      priceSpecification?.priceCurrency,
      $('meta[property="product:price:currency"]').attr("content"),
      $('meta[property="og:price:currency"]').attr("content"),
    ) || (html.includes("£") ? "GBP" : "USD")
  ).toUpperCase();

  const rawImages = Array.isArray(product.image) ? product.image : [product.image];
  const images = rawImages
    .map((item) => {
      if (typeof item === "string") return absoluteUrl(item, url);
      if (item && typeof item === "object") {
        return absoluteUrl(String((item as Record<string, unknown>).url || ""), url);
      }
      return null;
    })
    .filter((item): item is string => Boolean(item))
    .slice(0, 12);
  const ogImage = absoluteUrl($('meta[property="og:image"]').attr("content") || "", url);
  if (ogImage && !images.includes(ogImage)) images.unshift(ogImage);
  if (images.length === 0) return null;

  const category = firstString(product.category, $('meta[property="product:category"]').attr("content")) || site;
  const gender = inferGender(`${category} ${name}`);
  const description = firstString(product.description, $('meta[name="description"]').attr("content"));

  return {
    name,
    description,
    price: rawPrice,
    currency,
    images: images.slice(0, 12),
    category: category.slice(0, 80),
    gender,
    url,
  };
}


function newSiteStats() {
  return { discovered: 0, imported: 0, duplicates: 0, rejected: 0, error: null as string | null };
}

async function importSite(
  prisma: PrismaClient,
  retailer: string,
  options: Options,
  names: Set<string>,
  slugs: Set<string>,
  stats: RunStats,
): Promise<void> {
  const origin = new URL(retailer).origin;
  const domain = new URL(retailer).hostname.replace(/^www\./, "");
  const siteStats = stats.bySite[domain] ?? newSiteStats();
  stats.bySite[domain] = siteStats;

  const robots = await getText(new URL("/robots.txt", origin).toString());
  if (!robots) {
    siteStats.error = "robots.txt unavailable; site skipped";
    stats.errors.push(`${domain}: ${siteStats.error}`);
    return;
  }

  const rules = readRobots(robots);
  const sitemapUrls = await discoverSitemapUrls(origin, rules.sitemaps);
  const productUrls = new Set<string>();

  for (const sitemap of sitemapUrls) {
    await sitemapProductUrls(sitemap, productUrls, options.delayMs);
    await sleep(options.delayMs);
    if (productUrls.size >= MAX_PRODUCT_URLS_PER_HOST) break;
  }

  siteStats.discovered = productUrls.size;
  stats.discovered += productUrls.size;
  console.log(`[Midas scrape] ${domain}: discovered ${productUrls.size} product URLs`);

  let attempted = 0;
  for (const rawUrl of productUrls) {
    if (stats.imported >= options.totalLimit) break;
    if (siteStats.imported >= options.perSite) break;

    const url = absoluteUrl(rawUrl, origin);
    if (!url || isDisallowed(url, rules.disallowed)) continue;

    attempted++;
    if (attempted % 10 === 1) {
      console.log(`[Midas scrape] ${domain}: attempting PDP ${attempted}`);
    }
    await sleep(options.delayMs);
    const html = await getText(url);
    if (!html) {
      siteStats.rejected++;
      stats.rejected++;
      continue;
    }

    const candidate = parseProduct(html, url, domain);
    if (!candidate) {
      siteStats.rejected++;
      stats.rejected++;
      continue;
    }

    const key = normalizedName(candidate.name);
    if (!key || names.has(key)) {
      siteStats.duplicates++;
      stats.duplicates++;
      continue;
    }

    let slugBase = key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
    if (!slugBase) {
      siteStats.rejected++;
      stats.rejected++;
      continue;
    }

    let slug = slugBase;
    let suffix = 2;
    while (slugs.has(slug)) slug = `${slugBase}-${suffix++}`;

    try {
      if (!options.dryRun) {
        await prisma.product.create({
          data: {
            slug,
            name: candidate.name,
            description: candidate.description,
            price: candidate.price,
            currency: candidate.currency,
            category: candidate.category,
            gender: candidate.gender,
            images: candidate.images,
            inventory: 0,
            isNew: true,
            isFeatured: false,
            status: "ACTIVE",
            brand: "Midas",
            sourceUrl: null,
            sourceHash: null,
            sku: null,
          },
        });
      }
      names.add(key);
      slugs.add(slug);
      siteStats.imported++;
      stats.imported++;
      console.log(`[Midas scrape] ${domain}: ${options.dryRun ? "would import" : "imported"} ${candidate.name}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      siteStats.error = message;
      stats.errors.push(`${domain}: ${message}`);
    }
  }
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  if (!process.env.DATABASE_URL && !options.dryRun) {
    throw new Error("DATABASE_URL is required for a non-dry-run import");
  }

  const prisma = new PrismaClient();
  const stats: RunStats = {
    discovered: 0,
    imported: 0,
    duplicates: 0,
    rejected: 0,
    errors: [],
    bySite: {},
  };

  console.log(
    `[Midas scrape] options ${JSON.stringify({
      dryRun: options.dryRun,
      perSite: options.perSite,
      totalLimit: options.totalLimit,
      delayMs: options.delayMs,
      sites: options.sites,
    })}`,
  );

  try {
    const existing = await prisma.product.findMany({ select: { name: true, slug: true } });
    const names = new Set<string>(existing.map((product) => normalizedName(product.name)));
    const slugs = new Set<string>(existing.map((product) => product.slug));
    console.log(`[Midas scrape] existing products: ${existing.length}`);

    for (const retailer of RETAILERS) {
      const domain = new URL(retailer).hostname.replace(/^www\./, "");
      if (options.sites.length > 0 && !options.sites.some((site) => optionLabel(site, domain))) continue;
      if (stats.imported >= options.totalLimit) break;
      await importSite(prisma, retailer, options, names, slugs, stats);
    }

    console.log(JSON.stringify({ ...stats, errors: stats.errors.slice(0, 50) }, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("[Midas scrape] fatal error", error);
  process.exitCode = 1;
});
