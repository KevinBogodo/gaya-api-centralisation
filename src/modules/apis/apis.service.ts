import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateApiDto } from './dto/create-api.dto';
import { UpdateApiDto } from './dto/update-api.dto';
import { SwaggerParserService } from './services/swagger-parser.service';
import { SyncService } from './services/sync.service';
import { I18nService } from 'nestjs-i18n';
import { Prisma, SourceType, ActivityType, SecurityLevel } from '@prisma/client';
import { PaginatedResponse } from '../../common/dto/pagination.dto';
import { createPaginatedResponse, getPaginationParams } from '../../common/utils/pagination.util';

@Injectable()
export class ApisService {
  constructor(
    private prisma: PrismaService,
    private swaggerParser: SwaggerParserService,
    private syncService: SyncService,
    private i18n: I18nService,
  ) {}

  async create(createApiDto: CreateApiDto, userId: string) {
    // Vérifier l'unicité du nom (insensible à la casse) seulement si un nom est fourni
    if (createApiDto.name) {
      const existingApi = await this.prisma.api.findFirst({
        where: {
          name: {
            equals: createApiDto.name,
            mode: 'insensitive',
          },
        },
      });

      if (existingApi) {
        throw new BadRequestException(
          `Une API avec le nom "${createApiDto.name}" existe déjà`,
        );
      }
    }

    let swaggerJson: any;
    
    if (createApiDto.sourceType === SourceType.URL) {
      if (!createApiDto.sourceUrl) {
        throw new BadRequestException(
          await this.i18n.translate('messages.api.url_required'),
        );
      }
      
      try {
        swaggerJson = await this.swaggerParser.parseFromUrl(createApiDto.sourceUrl);
      } catch (error) {
        throw new BadRequestException(
          await this.i18n.translate('messages.api.invalid_swagger'),
        );
      }
    } else if (createApiDto.sourceType === SourceType.UPLOAD) {
      if (!createApiDto.swaggerJson) {
        throw new BadRequestException(
          await this.i18n.translate('messages.api.swagger_required'),
        );
      }
      
      try {
        swaggerJson = this.swaggerParser.validateSwagger(createApiDto.swaggerJson);
      } catch (error) {
        throw new BadRequestException(
          await this.i18n.translate('messages.api.invalid_swagger'),
        );
      }
    }

    const metadata = this.swaggerParser.extractMetadata(swaggerJson);

    const api = await this.prisma.api.create({
      data: {
        name: createApiDto.name || metadata.title || 'Unnamed API',
        title: metadata.title,
        description: createApiDto.description || metadata.description,
        category: createApiDto.category,
        securityLevel: createApiDto.securityLevel,
        sourceType: createApiDto.sourceType,
        sourceUrl: createApiDto.sourceUrl,
        swaggerJson,
        metadata: createApiDto.metadata || {},
        tags: createApiDto.tags || [],
        syncEnabled: createApiDto.sourceType === SourceType.URL && (createApiDto.syncEnabled ?? true),
        syncInterval: createApiDto.syncInterval,
        createdBy: userId,
        versions: {
          create: {
            version: metadata.version || '1.0.0',
            swaggerJson,
            changelog: ['Initial version'],
            isActive: true,
            isCurrent: true,
            createdBy: userId,
          },
        },
      },
      include: {
        versions: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    await this.prisma.activity.create({
      data: {
        userId,
        apiId: api.id,
        action: ActivityType.API_CREATED,
        details: {
          name: api.name,
          sourceType: api.sourceType,
        },
      },
    });

    if (api.syncEnabled) {
      this.syncService.scheduleSync(api.id);
    }

    return api;
  }

  async findAll(params?: {
    page?: number;
    size?: number;
    search?: string;
    category?: string;
    securityLevel?: string;
    orderBy?: Prisma.ApiOrderByWithRelationInput;
    userId?: string;
  }): Promise<PaginatedResponse<any>> {
    const { page = 1, size = 10, search, category, securityLevel, orderBy, userId } = params || {};
    
    const { skip, take } = getPaginationParams(page, size);

    const where: Prisma.ApiWhereInput = {};

    // Filtres de recherche
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ];
    }

    if (category) {
      where.category = category;
    }

    if (securityLevel) {
      where.securityLevel = securityLevel as any;
    }

    // Sécurité: limiter les APIs selon l'utilisateur connecté
    if (!userId) {
      // Utilisateur non connecté: seulement les APIs publiques
      if (where.OR) {
        // Si on a déjà des filtres de recherche, on les combine avec le filtre de sécurité
        where.AND = [
          { OR: where.OR },
          { securityLevel: SecurityLevel.PUBLIC },
        ];
        delete where.OR;
      } else {
        where.securityLevel = SecurityLevel.PUBLIC;
      }
    } else {
      // Utilisateur connecté: APIs publiques, internes, ou créées par lui
      const securityFilter = {
        OR: [
          { securityLevel: SecurityLevel.PUBLIC },
          { securityLevel: SecurityLevel.INTERNAL },
          { createdBy: userId },
        ],
      };

      if (where.OR) {
        // Si on a déjà des filtres de recherche, on les combine
        where.AND = [
          { OR: where.OR },
          securityFilter,
        ];
        delete where.OR;
      } else {
        Object.assign(where, securityFilter);
      }
    }

    const [apis, total] = await Promise.all([
      this.prisma.api.findMany({
        skip,
        take,
        where,
        orderBy: orderBy || { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          versions: {
            where: { isCurrent: true },
            take: 1,
          },
          _count: {
            select: {
              favorites: true,
              versions: true,
            },
          },
        },
      }),
      this.prisma.api.count({ where }),
    ]);

    return createPaginatedResponse(apis, total, page, size);
  }

  async findOne(id: string, userId?: string) {
    const api = await this.prisma.api.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        versions: {
          orderBy: { createdAt: 'desc' },
        },
        favorites: userId ? {
          where: { userId },
        } : false,
        syncLogs: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!api) {
      throw new NotFoundException(
        await this.i18n.translate('messages.api.not_found'),
      );
    }

    await this.prisma.api.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    if (userId) {
      await this.prisma.activity.create({
        data: {
          userId,
          apiId: api.id,
          action: ActivityType.API_VIEWED,
        },
      });
    }

    return api;
  }

  async update(id: string, updateApiDto: UpdateApiDto, userId: string) {
    const api = await this.findOne(id);

    // Si le nom est modifié, vérifier l'unicité
    if (updateApiDto.name && updateApiDto.name !== api.name) {
      const existingApi = await this.prisma.api.findFirst({
        where: {
          AND: [
            {
              name: {
                equals: updateApiDto.name,
                mode: 'insensitive',
              },
            },
            {
              id: {
                not: id,
              },
            },
          ],
        },
      });

      if (existingApi) {
        throw new BadRequestException(
          `Une API avec le nom "${updateApiDto.name}" existe déjà`,
        );
      }
    }

    const updatedApi = await this.prisma.api.update({
      where: { id },
      data: {
        ...updateApiDto,
        updatedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        versions: {
          where: { isCurrent: true },
          take: 1,
        },
      },
    });

    await this.prisma.activity.create({
      data: {
        userId,
        apiId: api.id,
        action: ActivityType.API_UPDATED,
        details: JSON.parse(JSON.stringify(updateApiDto)),
      },
    });

    return updatedApi;
  }

  async remove(id: string, userId: string) {
    const api = await this.findOne(id);

    await this.prisma.api.delete({
      where: { id },
    });

    await this.prisma.activity.create({
      data: {
        userId,
        action: ActivityType.API_DELETED,
        details: {
          name: api.name,
          id: api.id,
        },
      },
    });

    return { message: await this.i18n.translate('messages.api.deleted') };
  }

  async syncApi(id: string, userId?: string) {
    const api = await this.findOne(id);

    if (api.sourceType !== SourceType.URL || !api.sourceUrl) {
      throw new BadRequestException('API cannot be synced - no URL source');
    }

    const result = await this.syncService.syncApi(api);

    if (userId) {
      await this.prisma.activity.create({
        data: {
          userId,
          apiId: api.id,
          action: ActivityType.API_SYNCED,
          details: {
            status: result.status,
            changes: result.changes,
          },
        },
      });
    }

    return result;
  }

  async toggleFavorite(apiId: string, userId: string) {
    const api = await this.findOne(apiId);

    const existingFavorite = await this.prisma.favorite.findUnique({
      where: {
        userId_apiId: {
          userId,
          apiId,
        },
      },
    });

    if (existingFavorite) {
      await this.prisma.favorite.delete({
        where: {
          userId_apiId: {
            userId,
            apiId,
          },
        },
      });
      return { isFavorite: false };
    } else {
      await this.prisma.favorite.create({
        data: {
          userId,
          apiId,
        },
      });
      return { isFavorite: true };
    }
  }
}