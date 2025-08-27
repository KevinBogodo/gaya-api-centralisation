export enum RoleName {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  API_MANAGER = 'api_manager',
  CONTRIBUTOR = 'contributor',
  VIEWER = 'viewer',
}

export const DEFAULT_ROLE = RoleName.VIEWER;

export const SYSTEM_ROLES = [
  {
    name: RoleName.SUPER_ADMIN,
    displayName: 'Super Admin',
    description: 'Full system access',
    priority: 100,
    isSystem: true,
  },
  {
    name: RoleName.ADMIN,
    displayName: 'Administrator',
    description: 'API and user management',
    priority: 80,
    isSystem: true,
  },
  {
    name: RoleName.API_MANAGER,
    displayName: 'API Manager',
    description: 'API management only',
    priority: 60,
    isSystem: true,
  },
  {
    name: RoleName.CONTRIBUTOR,
    displayName: 'Contributor',
    description: 'Can create and manage own APIs',
    priority: 40,
    isSystem: true,
  },
  {
    name: RoleName.VIEWER,
    displayName: 'Viewer',
    description: 'Read-only access',
    priority: 20,
    isSystem: true,
  },
];