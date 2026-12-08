const { PrismaClient } = require('@prisma/client');
const dns = require('node:dns');
dns.setDefaultResultOrder('ipv4first');
const fs = require('node:fs');
const path = require('node:path');
const envPath = path.join(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = raw.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const p = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL });
const argv = process.argv.slice(2);
const dryRun = argv.includes('--dry-run');
(async () => {
  const rows = await p.product.findMany({ where: { brand: 'Midas' }, select: { id: true, slug: true, images: true } });
  let cleared = 0;
  for (const row of rows) {
    const good = row.images.filter((u) => typeof u === 'string' && u.includes('cloudinary.com/uojqq16p/'));
    if (good.length === row.images.length) continue;
    if (!dryRun) {
      await p.product.update({ where: { id: row.id }, data: { images: good } });
    }
    cleared++;
    console.log(`${dryRun ? 'would clear' : 'cleared'} ${row.slug}: ${row.images.length} -> ${good.length}`);
  }
  const after = await p.product.findMany({
    where: { brand: 'Midas', status: 'ACTIVE', images: { isEmpty: false } },
    select: { id: true },
  });
  console.log(`RESULT cleared=${cleared} visible_midas_products=${after.length}`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => p.$disconnect());
