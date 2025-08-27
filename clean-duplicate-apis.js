const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://ursa_admin:Ursa2011.@localhost:5432/gaya'
    }
  }
});

async function cleanDuplicateApis() {
  try {
    console.log('Checking for duplicate API names...');

    // Find all APIs grouped by name
    const duplicates = await prisma.$queryRaw`
      SELECT LOWER(name) as name, COUNT(*) as count 
      FROM apis 
      GROUP BY LOWER(name) 
      HAVING COUNT(*) > 1
    `;

    if (duplicates.length === 0) {
      console.log('No duplicate API names found');
      return;
    }

    console.log('Found duplicates:', duplicates);

    // For each duplicate name, keep the oldest and delete the rest
    for (const duplicate of duplicates) {
      console.log(`Processing duplicates for name: "${duplicate.name}"`);
      
      const apisWithSameName = await prisma.api.findMany({
        where: {
          name: {
            equals: duplicate.name,
            mode: 'insensitive'
          }
        },
        orderBy: {
          createdAt: 'asc' // Keep the oldest one
        }
      });

      console.log(`Found ${apisWithSameName.length} APIs with name "${duplicate.name}"`);

      // Delete all except the first one (oldest)
      const toDelete = apisWithSameName.slice(1);
      
      for (const api of toDelete) {
        console.log(`Deleting API: ${api.id} - ${api.name} (created: ${api.createdAt})`);
        await prisma.api.delete({
          where: { id: api.id }
        });
      }

      console.log(`Kept API: ${apisWithSameName[0].id} - ${apisWithSameName[0].name} (created: ${apisWithSameName[0].createdAt})`);
    }

    console.log('Cleanup completed successfully');

  } catch (error) {
    console.error('Error during cleanup:', error);
  } finally {
    await prisma.$disconnect();
  }
}

cleanDuplicateApis();