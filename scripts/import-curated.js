/**
 * Midas curated multi-retailer importer.
 *
 * Goals:
 * - Import thousands of products, but only with usable JSON-LD, price, and images.
 * - Classify into Midas departments: Women, Men, Shoes, Bags, Watches,
 *   Jewellery, Accessories, Beauty.
 * - Mirror images to the real Midas Cloudinary account before writing.
 * - Add-only: never updates/deletes existing products.
 *
 * Usage:
 *   node scripts/import-curated.js --dry-run --per-site 20
 *   node scripts/import-curated.js --per-site 500 --total 5000 --delay 250
 */
const { PrismaClient } = require('@prisma/client');
const dns = require('node:dns');
dns.setDefaultResultOrder('ipv4first');
const cheerio = require('cheerio');
const fs = require('node:fs');
const path = require('node:path');

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });

const CLOUD = 'uojqq16p';
const PRESET = 'Midas_club';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const RETAILERS = [
  { host: 'fashionnova.com', url: 'https://www.fashionnova.com', sitemaps: ['https://www.fashionnova.com/sitemap/products.xml'] },
  { host: 'rainbowshops.com', url: 'https://www.rainbowshops.com', sitemaps: ['https://www.rainbowshops.com/sitemap.xml'] },
  { host: 'shopcider.com', url: 'https://www.shopcider.com', sitemaps: ['https://www.shopcider.com/sitemap.xml'] },
  { host: 'boohoo.com', url: 'https://www.boohoo.com', sitemaps: ['https://www.boohoo.com/sitemap/boohooww/products-0.xml', 'https://www.boohoo.com/sitemap/boohooww/products-1.xml', 'https://www.boohoo.com/sitemap/boohooww/products-2.xml', 'https://www.boohoo.com/sitemap/boohooww/products-3.xml'] },
  { host: 'asos.com', url: 'https://www.asos.com', sitemaps: ['https://www.asos.com/sitemap.xml'] },
  { host: 'forever21.com', url: 'https://www.forever21.com', sitemaps: ['https://www.forever21.com/sitemap.xml'] },
  { host: 'ae.com', url: 'https://www.ae.com', sitemaps: ['https://www.ae.com/sitemap.xml'] },
  { host: 'prettylittlething.com', url: 'https://www.prettylittlething.com', sitemaps: ['https://www.prettylittlething.com/sitemap/prettylittlething/products-0.xml', 'https://www.prettylittlething.com/sitemap/prettylittlething/products-1.xml', 'https://www.prettylittlething.com/sitemap/prettylittlething/products-2.xml'] },
  { host: 'fossil.com', url: 'https://www.fossil.com', sitemaps: ['https://www.fossil.com/en-us/sitemap_index.xml'] },
  { host: 'mvmt.com', url: 'https://mvmt.com', sitemaps: ['https://mvmt.com/sitemap.xml'] },
  { host: 'timex.com', url: 'https://timex.com', sitemaps: ['https://timex.com/sitemap.xml'] },
  { host: 'seikowatches.com', url: 'https://www.seikowatches.com', sitemaps: ['https://www.seikowatches.com/sitemap.xml', 'https://www.seikowatches.com/us/en/sitemap.xml'] },
  // Nasty Gal currently serves a "coming soon" page, so it is registered but
  // skipped until its catalogue is live again.
];

const DEPARTMENT_RULES = [
  { name: 'Watches', test: /\bwatch(es)?\b|chronograph|smartwatch|timepiece|wristwatch|\bsports? watch\b/i },
  { name: 'Shoes', test: /\bshoes?\b|heel|stiletto|sandal|slide|slipper|ballet flat|loafer|sneaker|trainer|boot|mule|wedge|\bpump\b/i },
  { name: 'Bags', test: /\bbags?\b|handbag|tote bag|crossbody|shoulder bag|clutch|satchel|hobo bag|bucket bag|backpack|wallet|card holder|purse/i },
  { name: 'Jewellery', test: /necklace|earring|bracelet|\bring\b|anklet|jewel|pendant/i },
  { name: 'Beauty', test: /makeup|skincare|fragrance|perfume|cosmetic|lipstick|foundation|mascara|beauty tool|hand wash/i },
  { name: 'Accessories', test: /sunglass|glasses|belt|cap\b|hat\b|beanie|scarf|hair clip|hair band|headband|hair access|tights?|gloves?|keychain|phone case/i },
  { name: 'Women', test: /dress|top\b|jeans?|skirt|trouser|jumpsuit|blazer|coat|jacket|swimsuit|bikini|lingerie|bodysuit|corset|cardigan|hoodie|sweater|shirt|blouse|romper|culotte|pajama|sleep|lounge|camisole|tankini|womens?|ladies/i },
  { name: 'Men', test: /\bmen('|’)?s?\b|menswear|polo|chino|tracksuit|boxer|briefs?|gym king|\bman\b/i },
];

function classify(text) {
  const source = String(text || '');
  for (const rule of DEPARTMENT_RULES) if (rule.test.test(source)) return rule.name;
  return 'Women';
}

function normalizeName(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}

function slugify(value) {
  return normalizeName(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
}

const dryRun = argv.includes('--dry-run');
const perSite = Math.max(1, Number(arg('--per-site', 300)));
const totalLimit = Math.max(1, Number(arg('--total', 3000)));
const delay = Math.max(0, Number(arg('--delay', 250)));
const imageLimit = Math.max(1, Number(arg('--images', 6)));
const onlySites = arg('--site', '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));


async function getText(url, timeout = 20000) {
  try {
    const r = await fetch(url, {
      headers: { 'user-agent': UA, accept: 'text/html,application/xml,text/xml,*/*', 'accept-language': 'en-US,en;q=0.9' },
      signal: AbortSignal.timeout(timeout),
      redirect: 'follow',
    });
    return r.ok ? await r.text() : null;
  } catch { return null; }
}

async function sitemapUrls(sitemapUrl, seen = new Set(), depth = 0) {
  if (depth > 3 || seen.has(sitemapUrl)) return seen;
  seen.add(sitemapUrl);
  const xml = await getText(sitemapUrl, 30000);
  if (!xml) return seen;
  const $ = cheerio.load(xml, { xmlMode: true });
  const locs = $('loc').map((_, el) => $(el).text().trim()).get();
  const childMaps = locs.filter((u) => /\.xml(\?|$)|sitemap/i.test(u));
  if (childMaps.length) {
    for (const child of childMaps.slice(0, 60)) await sitemapUrls(child, seen, depth + 1);
  }
  return seen;
}

function flattenLd(value) {
  if (Array.isArray(value)) return value.flatMap(flattenLd);
  if (!value || typeof value !== 'object') return [];
  const obj = value;
  return [obj, ...flattenLd(obj['@graph'] || []), ...flattenLd(obj.hasVariant || [])];
}

function firstString(...values) {
  for (const v of values) if (typeof v === 'string' && v.trim()) return v.trim();
  return null;
}

function parseProduct(html, url, host) {
  const $ = cheerio.load(html);
  const nodes = [];
  for (const block of $('script[type="application/ld+json"]').toArray()) {
    try { nodes.push(...flattenLd(JSON.parse($(block).text()))); } catch {}
  }
  const product = nodes.find((n) => (Array.isArray(n['@type']) ? n['@type'] : [n['@type']])
    .some((t) => String(t).toLowerCase() === 'product'));
  if (!product) return null;

  const name = firstString(product.name, $('h1').first().text(), $('meta[property="og:title"]').attr('content'));
  if (!name || name.length < 2) return null;

  const offersValue = Array.isArray(product.offers) ? product.offers[0] : product.offers;
  const offer = offersValue && typeof offersValue === 'object' ? offersValue : {};
  const spec = (offer.priceSpecification && typeof offer.priceSpecification === 'object') ? offer.priceSpecification : {};
  const embedded = html.match(/"price"\s*:\s*\{\s*"current"\s*:\s*\{\s*"value"\s*:\s*([0-9.]+)/i);
  const price = Number(offer.price ?? spec.price ??
    $('meta[property="product:price:amount"]').attr('content') ??
    $('meta[property="og:price:amount"]').attr('content') ?? embedded?.[1]);
  if (!Number.isFinite(price) || price <= 0 || price > 1000000) return null;
  const currency = (firstString(offer.priceCurrency, spec.priceCurrency,
    $('meta[property="product:price:currency"]').attr('content'),
    $('meta[property="og:price:currency"]').attr('content')) ||
    (html.includes('£') ? 'GBP' : html.includes('₦') ? 'NGN' : 'USD')).toUpperCase();

  const rawImages = Array.isArray(product.image) ? product.image : [product.image];
  const images = rawImages.map((item) => {
    const value = typeof item === 'string' ? item : item && item.url;
    try {
      if (!value) return null;
      const parsed = new URL(value, url);
      parsed.hash = '';
      return /^https?:$/.test(parsed.protocol) ? parsed.toString() : null;
    } catch { return null; }
  }).filter(Boolean).filter((u) => !/missing|placeholder|no-image/i.test(u));
  const og = $('meta[property="og:image"]').attr('content');
  if (og && /^https?:/.test(og)) images.unshift(og);
  const uniqueImages = [...new Set(images)].slice(0, 6);
  if (!uniqueImages.length) return null;

  const categoryText = firstString(product.category, $('meta[property="product:category"]').attr('content'), name) || '';
  const department = classify(`${categoryText} ${name} ${host}`);
  const gender = /\bmen|menswear|man\b/i.test(`${categoryText} ${name}`) ? 'Men'
    : /\bwomen|womens|ladies|woman\b/i.test(`${categoryText} ${name}`) ? 'Women' : 'Unisex';

  return {
    name,
    description: firstString(product.description, $('meta[name="description"]').attr('content')),
    price,
    currency,
    images: uniqueImages,
    category: department,
    subcategory: categoryText.slice(0, 80) || null,
    gender,
    host,
    url,
  };
}

async function fetchImage(url) {
  const r = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'image/*', referer: new URL(url).origin + '/' },
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const type = r.headers.get('content-type') || '';
  if (!type.startsWith('image/')) throw new Error(`not image ${type}`);
  const bytes = Buffer.from(await r.arrayBuffer());
  if (bytes.length < 500) throw new Error('tiny');
  return { bytes, type };
}

async function uploadImage(image, publicId) {
  const ext = image.type.includes('png') ? 'png' : image.type.includes('webp') ? 'webp' : 'jpg';
  const form = new FormData();
  form.append('file', new Blob([image.bytes], { type: image.type }), `${publicId}.${ext}`);
  form.append('upload_preset', PRESET);
  form.append('public_id', publicId);
  form.append('folder', 'midas/catalog');
  const r = await fetch(UPLOAD_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(30000) });
  const text = await r.text();
  if (!r.ok) throw new Error(`Cloudinary ${r.status}: ${text.slice(0, 100)}`);
  const json = JSON.parse(text);
  if (!json.secure_url) throw new Error('no secure_url');
  return json.secure_url;
}

async function mirrorImages(product) {
  const uploaded = [];
  for (let i = 0; i < Math.min(product.images.length, imageLimit); i++) {
    try {
      const image = await fetchImage(product.images[i]);
      const publicId = `${product.host}-${slugify(product.name).slice(0, 60)}-${i + 1}-${Date.now().toString(36)}`;
      if (dryRun) uploaded.push(`DRYRUN-cloudinary/${CLOUD}/${publicId}`);
      else {
        uploaded.push(await uploadImage(image, publicId));
        await sleep(80);
      }
    } catch {}
  }
  return uploaded;
}

function productUrlMatches(host, url) {
  const path = new URL(url).pathname;
  if (host === 'asos.com') return /\/prd\/\d+/.test(path);
  if (host === 'boohoo.com' || host === 'prettylittlething.com') return /\/product\//.test(path);
  if (host === 'ae.com') return /\/(product|p)\//i.test(path) || /\.jsp$/i.test(path);
  if (host === 'fossil.com') return /\/(p|product)\//i.test(path) || /\/[a-z0-9-]+\.html$/i.test(path);
  if (host === 'seikowatches.com') return /\/watch|\/[a-z0-9-]+\.html$/i.test(path);
  return /\/(products?|goods|p)\//i.test(path) || /\/(?:pd|dp)\/[a-z0-9-]+/i.test(path);
}


async function main() {
  const existing = await prisma.product.findMany({ select: { name: true, slug: true } });
  const names = new Set(existing.map((p) => normalizeName(p.name)));
  const slugs = new Set(existing.map((p) => p.slug));
  console.log(`[curated] existing=${existing.length} dryRun=${dryRun} perSite=${perSite} total=${totalLimit}`);

  const stats = { discovered: 0, parsed: 0, imported: 0, duplicates: 0, rejected: 0, bySite: {}, departments: {} };

  for (const retailer of RETAILERS) {
    if (stats.imported >= totalLimit) break;
    if (onlySites.length && !onlySites.includes(retailer.host)) continue;
    const siteStats = { discovered: 0, imported: 0, rejected: 0, duplicates: 0, error: null };
    stats.bySite[retailer.host] = siteStats;

    const urls = new Set();
    for (const sitemap of retailer.sitemaps) {
      for (const xmlUrl of await sitemapUrls(sitemap)) {
        const xml = await getText(xmlUrl, 30000);
        if (!xml) continue;
        const $ = cheerio.load(xml, { xmlMode: true });
        $('loc').each((_, el) => {
          const value = $(el).text().trim();
          try {
            const parsed = new URL(value, retailer.url);
            if (parsed.hostname.replace(/^www\./, '') === retailer.host && productUrlMatches(retailer.host, parsed.toString())) {
              parsed.hash = '';
              urls.add(parsed.toString());
            }
          } catch {}
        });
        if (urls.size >= perSite * 3) break;
      }
      if (urls.size >= perSite * 3) break;
    }

    siteStats.discovered = urls.size;
    stats.discovered += urls.size;
    console.log(`[curated] ${retailer.host}: discovered ${urls.size}`);

    let attempted = 0;
    for (const url of urls) {
      if (stats.imported >= totalLimit || siteStats.imported >= perSite) break;
      attempted++;
      if (attempted % 25 === 1) console.log(`[curated] ${retailer.host}: PDP ${attempted}`);
      await sleep(delay);
      const html = await getText(url, 15000);
      const product = html ? parseProduct(html, url, retailer.host) : null;
      if (!product) { siteStats.rejected++; stats.rejected++; continue; }
      stats.parsed++;

      const key = normalizeName(product.name);
      if (!key || names.has(key)) { siteStats.duplicates++; stats.duplicates++; continue; }
      let slugBase = slugify(product.name);
      if (!slugBase) { siteStats.rejected++; stats.rejected++; continue; }
      let slug = slugBase;
      let suffix = 2;
      while (slugs.has(slug)) slug = `${slugBase}-${suffix++}`;

      const images = await mirrorImages(product);
      if (!images.length) { siteStats.rejected++; stats.rejected++; continue; }

      try {
        if (!dryRun) {
          await prisma.product.create({ data: {
            slug,
            name: product.name,
            description: product.description,
            price: product.price,
            currency: product.currency,
            category: product.category,
            subcategory: product.subcategory,
            gender: product.gender,
            images,
            inventory: 0,
            isNew: true,
            isFeatured: false,
            status: 'ACTIVE',
            brand: 'Midas',
          }});
        }
        names.add(key);
        slugs.add(slug);
        siteStats.imported++;
        stats.imported++;
        stats.departments[product.category] = (stats.departments[product.category] || 0) + 1;
        if (siteStats.imported % 10 === 1) {
          console.log(`[curated] ${retailer.host}: imported ${siteStats.imported} (${product.category}) ${product.name}`);
        }
      } catch (e) {
        siteStats.error = e.message;
        siteStats.rejected++;
        stats.rejected++;
      }
    }
  }

  console.log(JSON.stringify(stats, null, 2));
}

main().catch((e) => { console.error('[curated] fatal', e); process.exitCode = 1; }).finally(() => prisma.$disconnect());

