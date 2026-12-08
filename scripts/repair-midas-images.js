/**
 * Repair broken Midas product images: re-fetch live PDPs, extract fresh JSON-LD
 * images, upload to Cloudinary uojqq16p / Midas_club.
 *
 *   node --dns-result-order=ipv4first scripts/repair-midas-images.js --dry-run
 *   node --dns-result-order=ipv4first scripts/repair-midas-images.js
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
let dbUrl = process.env.DATABASE_URL || '';
const CLOUD = 'uojqq16p';
const PRESET = 'Midas_club';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const prisma = new PrismaClient({ datasourceUrl: dbUrl });
const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
const limit = Math.max(1, Number(argv[argv.indexOf('--limit') + 1] || 100));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SITE_CONFIG = [
  { host: 'shopcider.com', sitemap: 'https://www.shopcider.com/sitemap_product_1.xml' },
  { host: 'boohoo.com', sitemap: 'https://www.boohoo.com/sitemap/boohooww/products-3.xml' },
  { host: 'asos.com', sitemap: 'https://www.asos.com/sitemap.xml?segment=womens-news' },
];

function flatten(value) {
  if (Array.isArray(value)) return value.flatMap(flatten);
  if (!value || typeof value !== 'object') return [];
  const obj = value;
  return [obj, ...flatten(obj['@graph'] || []), ...flatten(obj.hasVariant || [])];
}

function slugify(value) {
  return String(value).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function matchUrl(productSlug, map) {
  const tokens = new Set(slugify(productSlug).split('-').filter((t) => t.length > 2));
  let best = null;
  let bestScore = 0;
  for (const [key, url] of map) {
    const keyTokens = new Set(key.split('-').filter((t) => t.length > 2));
    let score = 0;
    for (const token of tokens) if (keyTokens.has(token)) score++;
    const ratio = tokens.size ? score / tokens.size : 0;
    if (ratio > bestScore) { bestScore = ratio; best = url; }
  }
  return bestScore >= 0.5 ? best : null;
}

async function getText(url, timeout = 20000) {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(timeout) });
    if (!r.ok) return null;
    return await r.text();
  } catch { return null; }
}

async function discoverUrls(config) {
  const collect = (xml) => {
    const $ = cheerio.load(xml, { xmlMode: true });
    return $('loc').map((_, el) => $(el).text().trim()).get();
  };
  let locs = collect(await getText(config.sitemap, 30000) || '');
  const childSitemaps = locs.filter((u) => /\.xml(\?|$)|sitemap/i.test(u));
  for (const child of childSitemaps.slice(0, 20)) {
    const more = await getText(child, 30000);
    if (more) locs = locs.concat(collect(more));
    await sleep(150);
  }
  const productUrls = locs.filter((u) => {
    if (!u.includes(config.host)) return false;
    if (config.host === 'asos.com') return /\/prd\/\d+/.test(u);
    if (config.host === 'boohoo.com') return /\/product\//.test(u);
    return /\/goods\//.test(u);
  });
  return [...new Set(productUrls)];
}

async function findAsosByName(productName, urls) {
  const wanted = new Set(slugify(productName).split('-').filter((t) => t.length > 2));
  let best = null;
  let bestScore = 0;
  for (const url of urls.slice(0, 200)) {
    const html = await getText(url, 12000);
    if (!html) continue;
    const $ = cheerio.load(html);
    let name = '';
    for (const block of $('script[type="application/ld+json"]').toArray()) {
      try {
        for (const node of flatten(JSON.parse($(block).text()))) {
          if (String(node['@type'] || '').toLowerCase() === 'product' && node.name) name = String(node.name);
        }
      } catch {}
    }
    if (!name) continue;
    const tokens = new Set(slugify(name).split('-').filter((t) => t.length > 2));
    let score = 0;
    for (const t of wanted) if (tokens.has(t)) score++;
    const ratio = wanted.size ? score / wanted.size : 0;
    if (ratio > bestScore) { bestScore = ratio; best = url; }
    await sleep(50);
    if (bestScore >= 0.8) break;
  }
  return bestScore >= 0.5 ? best : null;
}

function imagesFromHtml(html) {
  const $ = cheerio.load(html);
  const out = [];
  for (const block of $('script[type="application/ld+json"]').toArray()) {
    let data;
    try { data = JSON.parse($(block).text()); } catch { continue; }
    for (const node of flatten(data)) {
      if (String(node['@type'] || '').toLowerCase() !== 'product') continue;
      const raw = Array.isArray(node.image) ? node.image : [node.image];
      for (const item of raw) {
        const url = typeof item === 'string' ? item : item && item.url;
        if (typeof url === 'string' && url.startsWith('http') && !/missing/i.test(url)) out.push(url);
      }
    }
  }
  const og = $('meta[property="og:image"]').attr('content');
  if (og && og.startsWith('http') && !/missing/i.test(og)) out.unshift(og);
  return [...new Set(out)].slice(0, 6);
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
  if (bytes.length < 500) throw new Error(`tiny ${bytes.length}b`);
  return { bytes, type };
}

async function upload(image, publicId) {
  const form = new FormData();
  const ext = image.type.includes('png') ? 'png' : image.type.includes('webp') ? 'webp' : 'jpg';
  form.append('file', new Blob([image.bytes], { type: image.type }), `${publicId}.${ext}`);
  form.append('upload_preset', PRESET);
  form.append('public_id', publicId);
  form.append('folder', 'midas/catalog');
  const r = await fetch(UPLOAD_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(30000) });
  const text = await r.text();
  if (!r.ok) throw new Error(`Cloudinary ${r.status}: ${text.slice(0, 120)}`);
  const json = JSON.parse(text);
  if (!json.secure_url) throw new Error('no secure_url');
  return json.secure_url;
}

async function main() {
  const broken = (await prisma.product.findMany({
    where: { brand: 'Midas' }, select: { id: true, slug: true, name: true, images: true },
  })).filter((p) => !p.images.some((u) => u.includes(`cloudinary.com/${CLOUD}/`)));
  console.log(`[repair] broken products=${broken.length} dryRun=${dryRun}`);

  const maps = {};
  for (const config of SITE_CONFIG) {
    const urls = await discoverUrls(config);
    const map = new Map();
    for (const url of urls) {
      const last = url.split('/').pop().replace(/\?.*$/, '').replace(/\.html$/, '');
      const key = slugify(last);
      if (!map.has(key)) map.set(key, url);
    }
    maps[config.host] = map;
    if (config.host === 'asos.com') maps.__asosUrls = urls;
    console.log(`[repair] ${config.host}: indexed ${map.size} product URLs`);
    await sleep(300);
  }

  let fixed = 0;
  let unmatched = 0;
  const failures = [];
  for (const product of broken.slice(0, limit)) {
    const slug = slugify(product.slug);
    let candidate = null;
    for (const [host, map] of Object.entries(maps)) {
      candidate = matchUrl(slug, map);
      if (candidate) break;
    }
    if (!candidate && maps.__asosUrls) {
      candidate = await findAsosByName(product.name, maps.__asosUrls);
    }
    if (!candidate) {
      unmatched++;
      failures.push(`NO_URL ${product.slug}`);
      continue;
    }
    const html = await getText(candidate);
    const images = html ? imagesFromHtml(html) : [];
    if (!images.length) {
      failures.push(`NO_IMAGES ${product.slug} ${candidate}`);
      continue;
    }
    const uploaded = [];
    for (let i = 0; i < images.length; i++) {
      try {
        const image = await fetchImage(images[i]);
        if (dryRun) uploaded.push(`DRYRUN-${i}`);
        else {
          uploaded.push(await upload(image, `${product.slug}-r${i + 1}`));
          await sleep(100);
        }
      } catch (e) { failures.push(`${product.slug}[${i}] ${e.message}`); }
    }
    if (uploaded.length && !dryRun) {
      await prisma.product.update({ where: { id: product.id }, data: { images: uploaded } });
      fixed++;
      console.log(`[repair] fixed ${product.slug}: ${uploaded.length} images`);
    } else if (uploaded.length) {
      fixed++;
      console.log(`[repair] would fix ${product.slug}: ${uploaded.length} images`);
    }
  }
  console.log(JSON.stringify({ broken: broken.length, fixed, unmatched, failures: failures.slice(0, 50) }, null, 2));
}

main().catch((e) => { console.error('[repair] fatal', e); process.exitCode = 1; }).finally(() => prisma.$disconnect());

