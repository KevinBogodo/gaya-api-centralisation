import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    if (isPublic) {
      // Pour les endpoints publics, on tente d'extraire l'utilisateur si un token est fourni
      if (authHeader && authHeader.startsWith('Bearer ')) {
        return super.canActivate(context);
      }
      return true;
    }
    
    // Pour les endpoints protégés, le token est obligatoire
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Authentication required. Please provide a valid access token.');
    }
    
    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
    // Vérifier si l'endpoint est public
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic) {
      return user; // Peut être null pour les endpoints publics
    }

    // Pour les endpoints protégés, on doit avoir un utilisateur valide
    if (err || !user) {
      throw new UnauthorizedException(
        info?.message || 
        err?.message || 
        'Access token is required'
      );
    }
    
    return user;
  }
}