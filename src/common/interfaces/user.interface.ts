import { User, Role, Permission } from '@prisma/client';

export interface UserWithRoles extends User {
  userRoles: Array<{
    userId: string;
    roleId: string;
    assignedBy: string | null;
    assignedAt: Date;
    expiresAt: Date | null;
    role: Role;
  }>;
}

export interface UserWithPermissions extends UserWithRoles {
  directPermissions: Array<{
    userId: string;
    permissionId: string;
    grantedBy: string | null;
    grantedAt: Date;
    expiresAt: Date | null;
    permission: Permission;
  }>;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  roles: string[];
  permissions: Array<{
    resource: string;
    action: string;
    scope: string | null;
  }>;
  user: UserWithPermissions;
}