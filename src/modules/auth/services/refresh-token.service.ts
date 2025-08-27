import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class RefreshTokenService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  async generateRefreshToken(userId: string, ipAddress?: string, userAgent?: string): Promise<string> {
    const token = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 jours d'expiration

    await this.prisma.refreshToken.create({
      data: {
        userId,
        token,
        ipAddress,
        userAgent,
        expiresAt,
      },
    });

    return token;
  }

  async validateRefreshToken(token: string): Promise<{ userId: string; isValid: boolean }> {
    const refreshToken = await this.prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!refreshToken) {
      return { userId: null, isValid: false };
    }

    if (refreshToken.revoked) {
      return { userId: null, isValid: false };
    }

    if (refreshToken.expiresAt < new Date()) {
      // Token expiré, le marquer comme révoqué
      await this.revokeToken(token);
      return { userId: null, isValid: false };
    }

    if (!refreshToken.user.isActive) {
      return { userId: null, isValid: false };
    }

    return { userId: refreshToken.userId, isValid: true };
  }

  async revokeToken(token: string, replacedBy?: string): Promise<boolean> {
    try {
      await this.prisma.refreshToken.update({
        where: { token },
        data: {
          revoked: true,
          revokedAt: new Date(),
          replacedBy,
        },
      });
      return true;
    } catch {
      return false;
    }
  }

  async revokeAllUserTokens(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revoked: false,
      },
      data: {
        revoked: true,
        revokedAt: new Date(),
      },
    });
  }

  async rotateRefreshToken(
    oldToken: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<{ newToken: string; userId: string } | null> {
    const validation = await this.validateRefreshToken(oldToken);
    
    if (!validation.isValid) {
      return null;
    }

    // Générer un nouveau token
    const newToken = await this.generateRefreshToken(validation.userId, ipAddress, userAgent);

    // Révoquer l'ancien token
    await this.revokeToken(oldToken, newToken);

    return { newToken, userId: validation.userId };
  }

  async cleanExpiredTokens(): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { revoked: true, revokedAt: { lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }, // Supprimer les tokens révoqués depuis plus de 30 jours
        ],
      },
    });
  }

  async getUserActiveTokens(userId: string) {
    return this.prisma.refreshToken.findMany({
      where: {
        userId,
        revoked: false,
        expiresAt: { gte: new Date() },
      },
      select: {
        id: true,
        token: true,
        ipAddress: true,
        userAgent: true,
        expiresAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}