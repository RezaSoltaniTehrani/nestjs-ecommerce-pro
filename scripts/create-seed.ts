import { PrismaClient } from '@prisma/client';
import fs from 'fs';
const prisma = new PrismaClient();

async function seedPosts() {
  const data = await prisma.post.findMany({
    take: 50,
    orderBy: { createdAt: 'desc' },
  });

  fs.writeFile(
    'prisma/seed-posts.json',
    JSON.stringify(data, null, 2),
    (err) => {
      if (err) {
        console.error('Error writing file:', err);
      } else {
        console.log('File written successfully');
      }
    },
  );
}

seedPosts().then(() => {
  console.log('Done');
});
