import { PrismaClient } from "@prisma/client";
import * as cheerio from "cheerio";

/**
 * Add-only Midas catalogue importer.
 *
 * Safety contract:
 * - Never updates or deletes an existing Product.
 * - Never writes supplier name, supplier URL, supplier SKU, or supplier identity.
 * - Supplier URLs exist only in memory for fetching and duplicate checks.
 * - New products are branded as Midas.
 * - A product is skipped when its normalized name already exists.
 *
 * Run from a trusted server environment with DATABASE_URL configured.
 */
const prisma = new PrismaClient();

const RETAILERS = [
  "https://www.fashionnova.com",
  "https://www.rainbowshops.com",
  "https://www.inspireuplift.com",
  "https://www.shopcider.com",
  "https://www.boohoo.com",
  "https://www.asos.com",
  "https://www.yesstyle.com",
  "https://www.notino.com",
  "https://www.strawberrynet.com",
] as const;

const USER_AGENT = "MidasCatalogIndexer/1.0 (+catalog indexing; contact site owner)";
const REQUEST_DELAY_MS = 1800;
const MAX_SITEMAPS_PER_HOST = 20;
const MAX_PRODUCTS_PER_HOST = 5000;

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

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizedName(value: string): string {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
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

async function getText(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: { "user-agent": USER_AGENT, accept: "text/html,application/xml,text/xml,*/*" },
      signal: AbortSignal.timeout(18000),
      redirect: "follow",
    });
    if (!response.ok) return null;
    return await response.text();
  } catch {
    return null;
  }
}

async function getAllowedPaths(origin: string): Promise<string[] | null> {
  const robots = await getText(new URL("/robots.txt", origin).toString());
  if (!robots) return null;
  const lines = robots.split(/\r?\n/);
  let applies = false;
  const disallowed: string[] = [];
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trim();
    const match = line.match(/^user-agent:\s*(.+)$/i);
    if (match) {
      applies = match[1].trim() === "*";
      continue;
    }
    if (applies) {
      const rule = line.match(/^disallow:\s*(.*)$/i);
      if (rule?.[1]) disallowed.push(rule[1].trim());
    }
  }
  return disallowed;
}

function isDisallowed(url: string, rules: string[] | null): boolean {
  if (!rules) return true;
  const path = new URL(url).pathname;
  return rules.some((rule) => rule !== "/" && path.startsWith(rule));
}

async function discoverSitemaps(origin: string): Promise<string[]> {
  const robots = await getText(new URL("/robots.txt", origin).toString());
  const found = [...(robots || "").matchAll(/^sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  const defaults = ["/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml"];
  return [...new Set([...found, ...defaults].map((u) => absoluteUrl(u, origin)).filter(Boolean) as string[])]
    .slice(0, MAX_SITEMAPS_PER_HOST);
}

async function sitemapProductUrls(sitemapUrl: string, seen: Set<string>, depth = 0): Promise<void> {
  if (depth > 2 || seen.size >= MAX_PRODUCTS_PER_HOST) return;
  const xml = await getText(sitemapUrl);
  if (!xml) return;
  const $ = cheerio.load(xml, { xmlMode: true });
  const children = $("sitemap loc").map((_, el) => $(el).text().trim()).get();
  if (children.length) {
    for (const child of children.slice(0, MAX_SITEMAPS_PER_HOST)) {
      await sitemapProductUrls(child, seen, depth + 1);
      await sleep(REQUEST_DELAY_MS);
      if (seen.size >= MAX_PRODUCTS_PER_HOST) break;
    }
    return;
  }
  $("url loc").each((_, el) => {
    const value = $(el).text().trim();
    if (/\/(products?|product|p)\//i.test(new URL(value, sitemapUrl).pathname)) {
      seen.add(value);
    }
  });
}

function flattenJsonLd(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  if (!value || typeof value !== "object") return [];
  const obj = value as Record<string, unknown>;
  const graph = Array.isArray(obj["@graph"]) ? obj["@graph"] : [];
  return [obj, ...flattenJsonLd(graph)];
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return null;
}

function parseProduct(html: string, url: string): ProductCandidate | null {
  const $ = cheerio.load(html);
  const blocks = $('script[type="application/ld+json"]').toArray();
  const nodes: Record<string, unknown>[] = [];
  for (const block of blocks) {
    try { nodes.push(...flattenJsonLd(JSON.parse($(block).text()))); } catch { /* ignore malformed JSON-LD */ }
  }
  const product = nodes.find((node) => {
    const type = node["@type"];
    return (Array.isArray(type) ? type : [type]).some((t) => String(t).toLowerCase() === "product");
  });
  if (!product) return null;

  const name = firstString(product.name, $("h1").first().text(), $('meta[property="og:title"]').attr("content"));
  if (!name || name.length < 2) return null;
  const offersValue = product.offers;
  const offers = Array.isArray(offersValue) ? offersValue[0] : offersValue;
  const offer = offers && typeof offers === "object" ? offers as Record<string, unknown> : {};
  const rawPrice = Number(offer.price ?? (offer.priceSpecification as Record<string, unknown> | undefined)?.price);
  if (!Number.isFinite(rawPrice) || rawPrice <= 0) return null;
  const currency = firstString(offer.priceCurrency) || "EUR";

  const rawImages = Array.isArray(product.image) ? product.image : [product.image];
  const images = rawImages.map((item) => {
    if (typeof item === "string") return absoluteUrl(item, url);
    if (item && typeof item === "object") return absoluteUrl(String((item as Record<string, unknown>).url || ""), url);
    return null;
  }).filter((item): item is string => Boolean(item)).slice(0, 12);
  if (!images.length) {
    const og = absoluteUrl($('meta[property="og:image"]').attr("content") || "", url);
    if (og) images.push(og);
  }
  if (!images.length) return null;

  const category = firstString(product.category, $('meta[property="product:category"]').attr("content")) || "Fashion";
  const categoryLower = category.toLowerCase();
  const gender = /beauty|makeup|skincare|fragrance|perfume|home/i.test(categoryLower) ? "Unisex"
    : /men|mens/i.test(categoryLower) ? "Men" : /women|womens|ladies/i.test(categoryLower) ? "Women" : "Unisex";
  const description = firstString(product.description, $('meta[name="description"]').attr("content"));
  return { name, description, price: rawPrice, currency, images, category, gender, url };
}

async function main() {
  const existing = await prisma.product.findMany({ select: { name: true, slug: true } });
  const names = new Set(existing.map((p) => normalizedName(p.name)));
  const slugs = new Set(existing.map((p) => p.slug));
  let discovered = 0;
  let imported = 0;
  let duplicates = 0;
  let rejected = 0;
  const errors: string[] = [];

  for (const retailer of RETAILERS) {
    const origin = new URL(retailer).origin;
    const rules = await getAllowedPaths(origin);
    if (!rules) {
      errors.push(`${origin}: robots.txt unavailable; skipped`);
      continue;
    }
    const urls = new Set<string>();
    for (const sitemap of await discoverSitemaps(origin)) {
      await sitemapProductUrls(sitemap, urls);
      await sleep(REQUEST_DELAY_MS);
      if (urls.size >= MAX_PRODUCTS_PER_HOST) break;
    }
    discovered += urls.size;
    console.log(`[Midas import] ${origin}: discovered ${urls.size} product URLs`);

    for (const rawUrl of urls) {
      const url = absoluteUrl(rawUrl, origin);
      if (!url || isDisallowed(url, rules)) continue;
      await sleep(REQUEST_DELAY_MS);
      const html = await getText(url);
      if (!html) { rejected++; continue; }
      const candidate = parseProduct(html, url);
      if (!candidate) { rejected++; continue; }
      const key = normalizedName(candidate.name);
      if (!key || names.has(key)) { duplicates++; continue; }

      let slugBase = key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0,  eighty());
      if (!slugBase) { rejected++; continue; }
      let slug = slugBase;
      let suffix = 2;
      while (slugs.has(slug)) slug = `${slugBase}-${suffix++}`;

      try {
        await prisma.product.create({
          data: {
            slug,
            name: candidate.name,
            description: candidate.description,
            price: candidate.price,
            currency: candidate.currency,
            category: candidate.category.slice(0, 80),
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
        names.add(key);
        slugs.add(slug);
        imported++;
      } catch (error) {
        errors.push(`${origin}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }

  console.log(JSON.stringify({ discovered, imported, duplicates, rejected, errors: errors.slice(0, 30) }, null, 2));
}

function eighty() { return 80; }

main().catch((error) => {
  console.error("[Midas import] Fatal error", error);
  process.exitCode = 1;
}).finally(async () => {
  await prisma.$disconnect();
});
