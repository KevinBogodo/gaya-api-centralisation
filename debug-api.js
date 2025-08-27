// Script de debug pour voir les données en BD
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://ursa_admin:Ursa2011.@localhost:5432/gaya'
    }
  }
});

async function main() {
  console.log('Checking APIs in database...');
  
  const apis = await prisma.api.findMany({
    select: {
      id: true,
      name: true,
      title: true,
      securityLevel: true,
      createdBy: true,
      isActive: true,
      createdAt: true,
    }
  });

  console.log('Found APIs:', JSON.stringify(apis, null, 2));

  console.log('\nChecking users...');
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
    }
  });

  console.log('Found users:', JSON.stringify(users, null, 2));

  await prisma.$disconnect();
}

main().catch(console.error);