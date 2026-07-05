import { PrismaClient } from '@prisma/client';
import seedData from '../prisma/seed-posts.json';

const prisma = new PrismaClient();

async function main() {
  try {
    await prisma.post.createMany({
      data: seedData.map((it) => ({
        ...it,
      })),
    });

    console.log('Seed data imported successfully');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
