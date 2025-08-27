import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { I18nService } from 'nestjs-i18n';
import { PrismaService } from '../../prisma/prisma.service';
import { ActivityType } from '@prisma/client';
import { RefreshTokenService } from './services/refresh-token.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private i18n: I18nService,
    private prisma: PrismaService,
    private refreshTokenService: RefreshTokenService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.invalid_credentials'),
      );
    }

    if (!user.isActive) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.user_inactive'),
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.invalid_credentials'),
      );
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto, ipAddress?: string, userAgent?: string) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    // Re-fetch user with full relations for token payload
    const fullUser = await this.usersService.findByEmail(loginDto.email);
    
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await this.prisma.activity.create({
      data: {
        userId: user.id,
        action: ActivityType.USER_LOGIN,
        ipAddress,
        userAgent,
      },
    });

    const payload = { 
      email: user.email, 
      sub: user.id,
      roles: fullUser?.userRoles?.map(ur => ur.role.name) || [],
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.refreshTokenService.generateRefreshToken(
      user.id,
      ipAddress,
      userAgent,
    );

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 3600, // 1 heure en secondes
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: fullUser?.userRoles?.map(ur => ur.role) || [],
      },
      message: await this.i18n.translate('messages.auth.login_success'),
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    
    if (existingUser) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.email_already_exists'),
      );
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    
    const user = await this.usersService.create({
      ...registerDto,
      password: hashedPassword,
    });

    await this.prisma.activity.create({
      data: {
        userId: user.id,
        action: ActivityType.USER_CREATED,
        details: { email: user.email },
      },
    });

    // Re-fetch user with full relations for token payload
    const fullUser = await this.usersService.findByEmail(registerDto.email);

    const payload = { 
      email: user.email, 
      sub: user.id,
      roles: fullUser?.userRoles?.map((ur: any) => ur.role.name) || [],
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = await this.refreshTokenService.generateRefreshToken(user.id);

    return {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_in: 3600, // 1 heure en secondes
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: fullUser?.userRoles?.map((ur: any) => ur.role) || [],
      },
      message: await this.i18n.translate('messages.auth.registration_success'),
    };
  }

  async logout(userId: string, refreshToken?: string, ipAddress?: string, userAgent?: string) {
    // Révoquer le refresh token s'il est fourni
    if (refreshToken) {
      await this.refreshTokenService.revokeToken(refreshToken);
    }

    await this.prisma.activity.create({
      data: {
        userId,
        action: ActivityType.USER_LOGOUT,
        ipAddress,
        userAgent,
      },
    });

    return {
      message: await this.i18n.translate('messages.auth.logout_success'),
    };
  }

  async refreshAccessToken(refreshToken: string, ipAddress?: string, userAgent?: string) {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required');
    }

    const tokenRotation = await this.refreshTokenService.rotateRefreshToken(
      refreshToken,
      ipAddress,
      userAgent,
    );

    if (!tokenRotation) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.token_invalid'),
      );
    }

    // Re-fetch user with roles pour le nouveau token
    const user = await this.usersService.findOne(tokenRotation.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        await this.i18n.translate('messages.auth.user_inactive'),
      );
    }

    const payload = { 
      email: user.email, 
      sub: user.id,
      roles: user.userRoles?.map(ur => ur.role.name) || [],
    };

    return {
      access_token: this.jwtService.sign(payload),
      refresh_token: tokenRotation.newToken,
      expires_in: 3600, // 1 heure en secondes
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.userRoles?.map(ur => ur.role) || [],
      },
    };
  }

  async revokeRefreshToken(refreshToken: string) {
    const success = await this.refreshTokenService.revokeToken(refreshToken);
    
    if (!success) {
      throw new BadRequestException('Invalid refresh token');
    }

    return {
      message: 'Refresh token revoked successfully',
    };
  }

  async revokeAllUserTokens(userId: string) {
    await this.refreshTokenService.revokeAllUserTokens(userId);

    return {
      message: 'All refresh tokens revoked successfully',
    };
  }

  async getUserTokens(userId: string) {
    return this.refreshTokenService.getUserActiveTokens(userId);
  }
}