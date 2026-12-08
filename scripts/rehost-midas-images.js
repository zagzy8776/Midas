/**
 * Rehost Product images to the real Midas Cloudinary account and update DB rows.
 * Cloud: uojqq16p | unsigned preset: Midas_club
 *
 * Usage:
 *   node --dns-result-order=ipv4first scripts/rehost-midas-images.js --dry-run --limit 1
 *   node --dns-result-order=ipv4first scripts/rehost-midas-images.js
 */
const { PrismaClient } = require('@prisma/client');
const fs = require('node:fs');
const path = require('node:path');

const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const CLOUD_NAME = 'uojqq16p';
const UPLOAD_PRESET = 'Midas_club';
const UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
const FOLDER = 'midas/catalog';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
const argv = process.argv.slice(2);
const value = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
const dryRun = argv.includes('--dry-run');
const limit = Math.max(1, Number(value('--limit') || 1000));
const brand = value('--brand') || 'Midas';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function safeId(slug, index) {
  return `${String(slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'product'}-${index + 1}`;
}

async function fetchImage(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8', referer: new URL(url).origin + '/' },
    signal: AbortSignal.timeout(15000),
    redirect: 'follow',
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const type = response.headers.get('content-type') || '';
  if (!type.startsWith('image/')) throw new Error(`not image (${type})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 500) throw new Error(`tiny image (${bytes.length}b)`);
  return { bytes, type };
}

async function upload(image, publicId) {
  const form = new FormData();
  const ext = image.type.includes('png') ? 'png' : image.type.includes('webp') ? 'webp' : 'jpg';
  form.append('file', new Blob([image.bytes], { type: image.type }), `${publicId}.${ext}`);
  form.append('upload_preset', UPLOAD_PRESET);
  form.append('public_id', publicId);
  form.append('folder', FOLDER);
  const response = await fetch(UPLOAD_URL, { method: 'POST', body: form, signal: AbortSignal.timeout(30000) });
  const body = await response.text();
  if (!response.ok) throw new Error(`Cloudinary ${response.status}: ${body.slice(0, 160)}`);
  const json = JSON.parse(body);
  if (!json.secure_url) throw new Error(`no secure_url: ${body.slice(0, 160)}`);
  return json.secure_url;
}

async function main() {
  const products = await prisma.product.findMany({
    where: { brand },
    select: { id: true, slug: true, name: true, images: true },
    orderBy: { createdAt: 'asc' },
    take: limit,
  });
  console.log(`[rehost] cloud=${CLOUD_NAME} preset=${UPLOAD_PRESET} products=${products.length} dryRun=${dryRun}`);

  let updated = 0;
  let uploaded = 0;
  let failed = 0;
  const failures = [];

  for (const product of products) {
    const urls = [...new Set(product.images.filter((u) => typeof u === 'string' && u.startsWith('http')))];
    if (!urls.length) continue;

    const mirrored = [];
    for (let i = 0; i < Math.min(urls.length, 6); i++) {
      const url = urls[i];
      if (url.includes(`cloudinary.com/${CLOUD_NAME}/`)) { mirrored.push(url); continue; }
      try {
        const image = await fetchImage(url);
        if (dryRun) {
          mirrored.push(`DRYRUN:${safeId(product.slug, i)}`);
        } else {
          const secureUrl = await upload(image, safeId(product.slug, i));
          mirrored.push(secureUrl);
          uploaded++;
          await sleep(120);
        }
      } catch (error) {
        failed++;
        failures.push(`${product.slug}[${i}] ${error.message}: ${url.slice(0, 110)}`);
      }
    }

    const cloudUrls = mirrored.filter((u) => u.includes(`cloudinary.com/${CLOUD_NAME}/`) || u.startsWith('DRYRUN:'));
    if (!cloudUrls.length) {
      console.warn(`[rehost] no uploadable images for ${product.slug}`);
      continue;
    }

    // Keep only Cloudinary URLs. If none uploaded, leave the row untouched.
    if (!dryRun) {
      await prisma.product.update({ where: { id: product.id }, data: { images: cloudUrls } });
      updated++;
    }
    console.log(`[rehost] ${dryRun ? 'would update' : 'updated'} ${product.slug}: ${cloudUrls.length} image(s)`);
  }

  console.log(JSON.stringify({ products: products.length, updated, uploaded, failed, failures: failures.slice(0, 40) }, null, 2));
}

main().catch((e) => { console.error('[rehost] fatal', e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
