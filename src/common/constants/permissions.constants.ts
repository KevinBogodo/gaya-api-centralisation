export enum Resource {
  API = 'api',
  USER = 'user',
  ROLE = 'role',
  PERMISSION = 'permission',
  CATEGORY = 'category',
  COLLECTION = 'collection',
  NOTIFICATION = 'notification',
  SYSTEM = 'system',
}

export enum Action {
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  MANAGE = 'manage',
}

export enum Scope {
  OWN = 'own',
  TEAM = 'team',
  ALL = 'all',
}

export interface PermissionDefinition {
  resource: Resource;
  action: Action;
  scope?: Scope;
  description: string;
}

export const SYSTEM_PERMISSIONS: PermissionDefinition[] = [
  // API permissions
  { resource: Resource.API, action: Action.CREATE, scope: Scope.OWN, description: 'Create own APIs' },
  { resource: Resource.API, action: Action.READ, scope: Scope.ALL, description: 'Read all APIs' },
  { resource: Resource.API, action: Action.UPDATE, scope: Scope.OWN, description: 'Update own APIs' },
  { resource: Resource.API, action: Action.UPDATE, scope: Scope.ALL, description: 'Update all APIs' },
  { resource: Resource.API, action: Action.DELETE, scope: Scope.OWN, description: 'Delete own APIs' },
  { resource: Resource.API, action: Action.DELETE, scope: Scope.ALL, description: 'Delete all APIs' },
  { resource: Resource.API, action: Action.MANAGE, scope: Scope.ALL, description: 'Manage all APIs' },

  // User permissions
  { resource: Resource.USER, action: Action.CREATE, description: 'Create users' },
  { resource: Resource.USER, action: Action.READ, scope: Scope.ALL, description: 'Read all users' },
  { resource: Resource.USER, action: Action.UPDATE, scope: Scope.OWN, description: 'Update own profile' },
  { resource: Resource.USER, action: Action.UPDATE, scope: Scope.ALL, description: 'Update all users' },
  { resource: Resource.USER, action: Action.DELETE, scope: Scope.ALL, description: 'Delete users' },
  { resource: Resource.USER, action: Action.MANAGE, scope: Scope.ALL, description: 'Manage all users' },

  // Role permissions
  { resource: Resource.ROLE, action: Action.CREATE, description: 'Create roles' },
  { resource: Resource.ROLE, action: Action.READ, description: 'Read roles' },
  { resource: Resource.ROLE, action: Action.UPDATE, description: 'Update roles' },
  { resource: Resource.ROLE, action: Action.DELETE, description: 'Delete roles' },
  { resource: Resource.ROLE, action: Action.MANAGE, description: 'Manage roles' },

  // Permission permissions
  { resource: Resource.PERMISSION, action: Action.READ, description: 'Read permissions' },
  { resource: Resource.PERMISSION, action: Action.MANAGE, description: 'Manage permissions' },

  // Category permissions
  { resource: Resource.CATEGORY, action: Action.CREATE, description: 'Create categories' },
  { resource: Resource.CATEGORY, action: Action.READ, description: 'Read categories' },
  { resource: Resource.CATEGORY, action: Action.UPDATE, description: 'Update categories' },
  { resource: Resource.CATEGORY, action: Action.DELETE, description: 'Delete categories' },

  // Collection permissions
  { resource: Resource.COLLECTION, action: Action.CREATE, scope: Scope.OWN, description: 'Create own collections' },
  { resource: Resource.COLLECTION, action: Action.READ, scope: Scope.OWN, description: 'Read own collections' },
  { resource: Resource.COLLECTION, action: Action.READ, scope: Scope.ALL, description: 'Read all collections' },
  { resource: Resource.COLLECTION, action: Action.UPDATE, scope: Scope.OWN, description: 'Update own collections' },
  { resource: Resource.COLLECTION, action: Action.DELETE, scope: Scope.OWN, description: 'Delete own collections' },

  // System permissions
  { resource: Resource.SYSTEM, action: Action.MANAGE, description: 'Manage system settings' },
];