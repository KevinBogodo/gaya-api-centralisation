import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { SwaggerParserService } from './swagger-parser.service';
import { SyncStatus, Api } from '@prisma/client';

@Injectable()
export class SyncService {
  private syncIntervals = new Map<string, NodeJS.Timeout>();

  constructor(
    private prisma: PrismaService,
    private swaggerParser: SwaggerParserService,
  ) {}

  async syncApi(api: Api): Promise<{
    status: SyncStatus;
    message?: string;
    changes?: string[];
    duration?: number;
  }> {
    const startTime = Date.now();

    try {
      await this.prisma.syncLog.create({
        data: {
          apiId: api.id,
          status: SyncStatus.IN_PROGRESS,
          message: 'Starting synchronization',
        },
      });

      if (!api.sourceUrl) {
        throw new Error('No source URL for synchronization');
      }

      const newSwaggerJson = await this.swaggerParser.parseFromUrl(api.sourceUrl);
      const changes = this.swaggerParser.compareSwaggerVersions(
        api.swaggerJson,
        newSwaggerJson,
      );

      const duration = Date.now() - startTime;

      if (changes.length === 0) {
        await this.prisma.syncLog.create({
          data: {
            apiId: api.id,
            status: SyncStatus.SKIPPED,
            message: 'No changes detected',
            duration,
          },
        });

        await this.prisma.api.update({
          where: { id: api.id },
          data: {
            lastSyncAt: new Date(),
            lastSyncError: null,
            isOnline: true,
          },
        });

        return {
          status: SyncStatus.SKIPPED,
          message: 'No changes detected',
          changes: [],
          duration,
        };
      }

      const currentVersion = await this.prisma.apiVersion.findFirst({
        where: {
          apiId: api.id,
          isCurrent: true,
        },
      });

      const newVersion = this.extractVersion(newSwaggerJson) || 
        (currentVersion ? this.incrementVersion(currentVersion.version) : '1.0.1');

      await this.prisma.apiVersion.updateMany({
        where: { apiId: api.id },
        data: { isCurrent: false },
      });

      await this.prisma.apiVersion.create({
        data: {
          apiId: api.id,
          version: newVersion,
          swaggerJson: newSwaggerJson,
          changelog: changes,
          isActive: true,
          isCurrent: true,
        },
      });

      const metadata = this.swaggerParser.extractMetadata(newSwaggerJson);

      await this.prisma.api.update({
        where: { id: api.id },
        data: {
          swaggerJson: newSwaggerJson,
          title: metadata.title,
          description: metadata.description,
          lastSyncAt: new Date(),
          lastSyncError: null,
          isOnline: true,
        },
      });

      await this.prisma.syncLog.create({
        data: {
          apiId: api.id,
          status: SyncStatus.SUCCESS,
          message: `Synchronized successfully with ${changes.length} changes`,
          changes: changes,
          duration,
        },
      });

      return {
        status: SyncStatus.SUCCESS,
        message: `Synchronized successfully with ${changes.length} changes`,
        changes,
        duration,
      };

    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error.message || 'Unknown synchronization error';

      await this.prisma.syncLog.create({
        data: {
          apiId: api.id,
          status: SyncStatus.FAILED,
          message: errorMessage,
          duration,
        },
      });

      await this.prisma.api.update({
        where: { id: api.id },
        data: {
          lastSyncError: errorMessage,
          isOnline: false,
        },
      });

      return {
        status: SyncStatus.FAILED,
        message: errorMessage,
        changes: [],
        duration,
      };
    }
  }

  scheduleSync(apiId: string, intervalMinutes: number = 60) {
    if (this.syncIntervals.has(apiId)) {
      clearInterval(this.syncIntervals.get(apiId)!);
    }

    const interval = setInterval(async () => {
      const api = await this.prisma.api.findUnique({
        where: { id: apiId },
      });

      if (api && api.syncEnabled) {
        await this.syncApi(api);
      } else {
        this.unscheduleSync(apiId);
      }
    }, intervalMinutes * 60 * 1000);

    this.syncIntervals.set(apiId, interval);
  }

  unscheduleSync(apiId: string) {
    const interval = this.syncIntervals.get(apiId);
    if (interval) {
      clearInterval(interval);
      this.syncIntervals.delete(apiId);
    }
  }

  async syncAllApis() {
    const apis = await this.prisma.api.findMany({
      where: {
        syncEnabled: true,
        sourceType: 'URL',
        isActive: true,
      },
    });

    const results = await Promise.allSettled(
      apis.map(api => this.syncApi(api))
    );

    return {
      total: apis.length,
      successful: results.filter(r => r.status === 'fulfilled').length,
      failed: results.filter(r => r.status === 'rejected').length,
      results: results.map((result, index) => ({
        apiId: apis[index].id,
        apiName: apis[index].name,
        result: result.status === 'fulfilled' ? result.value : result.reason,
      })),
    };
  }

  private extractVersion(swaggerJson: any): string | null {
    return swaggerJson.info?.version || null;
  }

  private incrementVersion(version: string): string {
    const parts = version.split('.');
    if (parts.length >= 3) {
      const patch = parseInt(parts[2], 10) || 0;
      parts[2] = (patch + 1).toString();
      return parts.join('.');
    }
    return version + '.1';
  }
}