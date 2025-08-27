const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'postgresql://ursa_admin:Ursa2011.@localhost:5432/gaya'
    }
  }
});

async function main() {
  try {
    // Find admin user
    const adminUser = await prisma.user.findUnique({
      where: { email: 'admin@gaya.local' }
    });

    if (!adminUser) {
      console.error('Admin user not found');
      return;
    }

    console.log('Admin user found:', adminUser.id);

    // Create test API with PUBLIC security level
    const testApi = await prisma.api.create({
      data: {
        name: 'Test API Public',
        title: 'Test API for Public Access',
        description: 'A test API with public access level',
        category: 'testing',
        securityLevel: 'PUBLIC', // Explicitly set to PUBLIC
        sourceType: 'UPLOAD',
        swaggerJson: {
          openapi: '3.0.0',
          info: {
            title: 'Test API',
            version: '1.0.0',
            description: 'A test API'
          },
          paths: {
            '/test': {
              get: {
                summary: 'Test endpoint',
                responses: {
                  '200': {
                    description: 'Success'
                  }
                }
              }
            }
          }
        },
        metadata: {},
        tags: ['test', 'public'],
        syncEnabled: false,
        createdBy: adminUser.id,
        versions: {
          create: {
            version: '1.0.0',
            swaggerJson: {
              openapi: '3.0.0',
              info: {
                title: 'Test API',
                version: '1.0.0'
              },
              paths: {
                '/test': {
                  get: {
                    summary: 'Test endpoint',
                    responses: {
                      '200': {
                        description: 'Success'
                      }
                    }
                  }
                }
              }
            },
            changelog: ['Initial version'],
            isActive: true,
            isCurrent: true,
            createdBy: adminUser.id,
          },
        },
      },
      include: {
        versions: true,
        user: true,
      },
    });

    console.log('Test API created:', JSON.stringify(testApi, null, 2));

  } catch (error) {
    console.error('Error creating test API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();