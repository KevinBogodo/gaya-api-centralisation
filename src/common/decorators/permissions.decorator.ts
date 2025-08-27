import { SetMetadata } from '@nestjs/common';
import { Resource, Action, Scope } from '../constants/permissions.constants';

export interface RequiredPermission {
  resource: Resource;
  action: Action;
  scope?: Scope;
}

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (...permissions: RequiredPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);