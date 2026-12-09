/**
 * Set Midas products to an admin-editable available stock level.
 * Midas sources after payment, so source-site stock does not equal Midas stock.
 *
 *   node scripts/set-midas-inventory.js --dry-run
 *   node scripts/set-midas-inventory.js --inventory 10
 */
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
const i = argv.indexOf('--inventory');
const inventory = i >= 0 && argv[i + 1] ? Math.max(1, Number(argv[i + 1])) : 10;

(async () => {
  const where = { brand: 'Midas', status: 'ACTIVE', images: { isEmpty: false } };
  if (!dryRun) {
    const result = await p.product.updateMany({ where, data: { inventory } });
    console.log(`UPDATED=${result.count} inventory=${inventory}`);
  } else {
    const count = await p.product.count({ where });
    console.log(`DRY_RUN would update=${count} inventory=${inventory}`);
  }
  const remainingZero = await p.product.count({ where: { brand: 'Midas', status: 'ACTIVE', images: { isEmpty: false }, inventory: 0 } });
  console.log(`REMAINING_ZERO_STOCK_WITH_IMAGES=${remainingZero}`);
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => p.$disconnect());
