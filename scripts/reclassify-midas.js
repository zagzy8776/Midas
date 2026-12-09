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
(async () => {
  const brands = await p.product.groupBy({ by: ['brand'], _count: { _all: true } });
  const midasActive = await p.product.count({ where: { brand: 'Midas', status: 'ACTIVE', images: { isEmpty: false } } });
  const categories = await p.product.groupBy({ by: ['category'], where: { brand: 'Midas' }, _count: { _all: true } });
  console.log(JSON.stringify({ brands, midasVisibleInCollection: midasActive, categories }, null, 2));
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => p.$disconnect());
