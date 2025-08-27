import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { SYSTEM_ROLES } from '../src/common/constants/roles.constants';
import { SYSTEM_PERMISSIONS } from '../src/common/constants/permissions.constants';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seeding...');

  await seedPermissions();
  await seedRoles();
  await seedRolePermissions();
  await seedCategories();
  await seedSystemConfig();
  await seedSuperAdmin();

  console.log('Database seeding completed!');
}

async function seedPermissions() {
  console.log('Seeding permissions...');
  
  for (const permissionDef of SYSTEM_PERMISSIONS) {
    // Check if permission already exists
    const existingPermission = await prisma.permission.findFirst({
      where: {
        resource: permissionDef.resource,
        action: permissionDef.action,
        scope: permissionDef.scope || null,
      },
    });

    if (existingPermission) {
      // Update existing permission
      await prisma.permission.update({
        where: { id: existingPermission.id },
        data: {
          description: permissionDef.description,
        },
      });
    } else {
      // Create new permission
      await prisma.permission.create({
        data: {
          resource: permissionDef.resource,
          action: permissionDef.action,
          scope: permissionDef.scope || null,
          description: permissionDef.description,
        },
      });
    }
  }
  
  console.log(`Created/updated ${SYSTEM_PERMISSIONS.length} permissions`);
}

async function seedRoles() {
  console.log('Seeding roles...');
  
  for (const roleDef of SYSTEM_ROLES) {
    await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {
        displayName: roleDef.displayName,
        description: roleDef.description,
        priority: roleDef.priority,
        isSystem: roleDef.isSystem,
      },
      create: {
        name: roleDef.name,
        displayName: roleDef.displayName,
        description: roleDef.description,
        priority: roleDef.priority,
        isSystem: roleDef.isSystem,
      },
    });
  }
  
  console.log(`Created/updated ${SYSTEM_ROLES.length} roles`);
}

async function seedRolePermissions() {
  console.log('Seeding role permissions...');
  
  const superAdminRole = await prisma.role.findUnique({
    where: { name: 'super_admin' },
  });
  
  const adminRole = await prisma.role.findUnique({
    where: { name: 'admin' },
  });
  
  const apiManagerRole = await prisma.role.findUnique({
    where: { name: 'api_manager' },
  });
  
  const contributorRole = await prisma.role.findUnique({
    where: { name: 'contributor' },
  });
  
  const viewerRole = await prisma.role.findUnique({
    where: { name: 'viewer' },
  });

  if (!superAdminRole || !adminRole || !apiManagerRole || !contributorRole || !viewerRole) {
    throw new Error('Required roles not found');
  }

  const allPermissions = await prisma.permission.findMany();

  // Super Admin: all permissions
  for (const permission of allPermissions) {
    const existingRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
    });

    if (!existingRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  // Admin: all except system management
  const adminPermissions = allPermissions.filter(p => 
    !(p.resource === 'system' && p.action === 'manage')
  );
  
  for (const permission of adminPermissions) {
    const existingRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      },
    });

    if (!existingRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: adminRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  // API Manager: API management permissions
  const apiManagerPermissions = allPermissions.filter(p => 
    p.resource === 'api' || 
    (p.resource === 'category' && p.action === 'read') ||
    (p.resource === 'collection' && (p.scope === 'own' || p.action === 'read'))
  );
  
  for (const permission of apiManagerPermissions) {
    const existingRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: apiManagerRole.id,
          permissionId: permission.id,
        },
      },
    });

    if (!existingRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: apiManagerRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  // Contributor: own API and collection management
  const contributorPermissions = allPermissions.filter(p => 
    (p.resource === 'api' && (p.scope === 'own' || p.action === 'read')) ||
    (p.resource === 'user' && p.action === 'update' && p.scope === 'own') ||
    (p.resource === 'category' && p.action === 'read') ||
    (p.resource === 'collection' && p.scope === 'own') ||
    (p.resource === 'collection' && p.action === 'read') ||
    (p.resource === 'permission' && p.action === 'read')
  );
  
  for (const permission of contributorPermissions) {
    const existingRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: contributorRole.id,
          permissionId: permission.id,
        },
      },
    });

    if (!existingRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: contributorRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  // Viewer: read-only access
  const viewerPermissions = allPermissions.filter(p => 
    p.action === 'read' && p.resource !== 'system'
  );
  
  for (const permission of viewerPermissions) {
    const existingRolePermission = await prisma.rolePermission.findUnique({
      where: {
        roleId_permissionId: {
          roleId: viewerRole.id,
          permissionId: permission.id,
        },
      },
    });

    if (!existingRolePermission) {
      await prisma.rolePermission.create({
        data: {
          roleId: viewerRole.id,
          permissionId: permission.id,
        },
      });
    }
  }

  console.log('Role permissions seeded');
}

async function seedCategories() {
  console.log('Seeding default categories...');
  
  const defaultCategories = [
    {
      name: 'authentication',
      displayName: 'Authentication',
      description: 'APIs related to user authentication and authorization',
      icon: '🔐',
      color: '#ff5722',
      order: 1,
    },
    {
      name: 'database',
      displayName: 'Database',
      description: 'Database and storage APIs',
      icon: '🗄️',
      color: '#2196f3',
      order: 2,
    },
    {
      name: 'external_services',
      displayName: 'External Services',
      description: 'Third-party service integrations',
      icon: '🌐',
      color: '#4caf50',
      order: 3,
    },
    {
      name: 'internal_tools',
      displayName: 'Internal Tools',
      description: 'Internal company tools and utilities',
      icon: '🔧',
      color: '#ff9800',
      order: 4,
    },
    {
      name: 'monitoring',
      displayName: 'Monitoring',
      description: 'Monitoring and analytics APIs',
      icon: '📊',
      color: '#9c27b0',
      order: 5,
    },
  ];

  for (const category of defaultCategories) {
    const existingCategory = await prisma.category.findUnique({
      where: { name: category.name },
    });

    if (existingCategory) {
      await prisma.category.update({
        where: { name: category.name },
        data: {
          displayName: category.displayName,
          description: category.description,
          icon: category.icon,
          color: category.color,
          order: category.order,
        },
      });
    } else {
      await prisma.category.create({
        data: category,
      });
    }
  }
  
  console.log(`Created/updated ${defaultCategories.length} categories`);
}

async function seedSystemConfig() {
  console.log('Seeding system configuration...');
  
  const configs = [
    {
      key: 'app_name',
      value: { value: 'GAYA API Platform' },
    },
    {
      key: 'default_sync_interval',
      value: { minutes: 60 },
    },
    {
      key: 'max_api_per_user',
      value: { count: 100 },
    },
    {
      key: 'allowed_swagger_hosts',
      value: { hosts: ['*'] },
    },
  ];

  for (const config of configs) {
    const existingConfig = await prisma.systemConfig.findUnique({
      where: { key: config.key },
    });

    if (existingConfig) {
      await prisma.systemConfig.update({
        where: { key: config.key },
        data: { value: config.value },
      });
    } else {
      await prisma.systemConfig.create({
        data: config,
      });
    }
  }
  
  console.log(`Created/updated ${configs.length} system configurations`);
}

async function seedSuperAdmin() {
  console.log('Seeding super admin user...');
  
  const superAdminRole = await prisma.role.findUnique({
    where: { name: 'super_admin' },
  });

  if (!superAdminRole) {
    throw new Error('Super Admin role not found');
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);

  let superAdmin = await prisma.user.findUnique({
    where: { email: 'admin@gaya.local' },
  });

  if (!superAdmin) {
    superAdmin = await prisma.user.create({
      data: {
        email: 'admin@gaya.local',
        password: hashedPassword,
        firstName: 'Super',
        lastName: 'Admin',
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        isActive: true,
      },
    });
  }

  const existingUserRole = await prisma.userRole.findUnique({
    where: {
      userId_roleId: {
        userId: superAdmin.id,
        roleId: superAdminRole.id,
      },
    },
  });

  if (!existingUserRole) {
    await prisma.userRole.create({
      data: {
        userId: superAdmin.id,
        roleId: superAdminRole.id,
      },
    });
  }

  console.log('Super admin user created: admin@gaya.local / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });