import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const categories = [
    'Personal Care & Beauty', 'Home & Kitchen', 'Food & Beverages',
    'Clothing & Apparel', 'Garden & Outdoors', 'Baby & Kids',
    'Health & Wellness', 'Office & Stationery', 'Pets', 'Travel & Adventure'
  ];

  const filters = [
    'plastic-free', 'compostable', 'vegan', 'recycled-materials',
    'biodegradable', 'organic', 'fair-trade', 'carbon-neutral',
    'zero-waste', 'cruelty-free', 'upcycled', 'natural-ingredients'
  ];

  for (const name of categories) {
    await prisma.category.upsert({ where: { name }, update: {}, create: { name } });
  }

  for (const name of filters) {
    await prisma.sustainabilityFilter.upsert({ where: { name }, update: {}, create: { name } });
  }

  console.log('Seeded successfully!');
}

main().catch(console.error).finally(() => prisma.$disconnect());