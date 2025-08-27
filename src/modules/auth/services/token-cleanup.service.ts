import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RefreshTokenService } from './refresh-token.service';

@Injectable()
export class TokenCleanupService {
  private readonly logger = new Logger(TokenCleanupService.name);

  constructor(private refreshTokenService: RefreshTokenService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async cleanExpiredTokens() {
    try {
      this.logger.log('Starting cleanup of expired refresh tokens...');
      await this.refreshTokenService.cleanExpiredTokens();
      this.logger.log('Expired refresh tokens cleaned up successfully');
    } catch (error) {
      this.logger.error('Error during token cleanup:', error);
    }
  }
}