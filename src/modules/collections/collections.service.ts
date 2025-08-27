import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { I18nService } from 'nestjs-i18n';
import { PaginatedResponse } from '../../common/dto/pagination.dto';
import { createPaginatedResponse, getPaginationParams } from '../../common/utils/pagination.util';

@Injectable()
export class CollectionsService {
  constructor(
    private prisma: PrismaService,
    private i18n: I18nService,
  ) {}

  async create(createCollectionDto: CreateCollectionDto, userId: string) {
    return this.prisma.collection.create({
      data: {
        ...createCollectionDto,
        userId,
      },
      include: {
        apis: {
          include: {
            api: {
              select: {
                id: true,
                name: true,
                title: true,
                description: true,
                category: true,
                securityLevel: true,
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async findAll(params?: {
    page?: number;
    size?: number;
    userId?: string;
    isPublic?: boolean;
  }): Promise<PaginatedResponse<any>> {
    const { page = 1, size = 10, userId, isPublic } = params || {};
    
    const { skip, take } = getPaginationParams(page, size);

    const where: any = {};
    
    if (userId) {
      where.OR = [
        { userId },
        { isPublic: true },
      ];
    } else if (isPublic !== undefined) {
      where.isPublic = isPublic;
    }

    const [collections, total] = await Promise.all([
      this.prisma.collection.findMany({
        skip,
        take,
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          apis: {
            include: {
              api: {
                select: {
                  id: true,
                  name: true,
                  title: true,
                  description: true,
                  category: true,
                  securityLevel: true,
                },
              },
            },
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.collection.count({ where }),
    ]);

    return createPaginatedResponse(collections, total, page, size);
  }

  async findOne(id: string, userId?: string) {
    const collection = await this.prisma.collection.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { isPublic: true },
        ].filter(Boolean),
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
        apis: {
          include: {
            api: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                  },
                },
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!collection) {
      throw new NotFoundException(
        await this.i18n.translate('messages.collection.not_found'),
      );
    }

    return collection;
  }

  async update(id: string, updateCollectionDto: UpdateCollectionDto, userId: string) {
    const collection = await this.prisma.collection.findFirst({
      where: { id, userId },
    });

    if (!collection) {
      throw new NotFoundException(
        await this.i18n.translate('messages.collection.not_found'),
      );
    }

    return this.prisma.collection.update({
      where: { id },
      data: updateCollectionDto,
      include: {
        apis: {
          include: {
            api: {
              select: {
                id: true,
                name: true,
                title: true,
                description: true,
                category: true,
                securityLevel: true,
              },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async remove(id: string, userId: string) {
    const collection = await this.prisma.collection.findFirst({
      where: { id, userId },
    });

    if (!collection) {
      throw new NotFoundException(
        await this.i18n.translate('messages.collection.not_found'),
      );
    }

    return this.prisma.collection.delete({
      where: { id },
    });
  }

  async addApi(collectionId: string, apiId: string, userId: string, notes?: string) {
    const collection = await this.prisma.collection.findFirst({
      where: { id: collectionId, userId },
    });

    if (!collection) {
      throw new NotFoundException(
        await this.i18n.translate('messages.collection.not_found'),
      );
    }

    const maxOrder = await this.prisma.collectionApi.findFirst({
      where: { collectionId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = (maxOrder?.order || 0) + 1;

    return this.prisma.collectionApi.create({
      data: {
        collectionId,
        apiId,
        notes,
        order,
      },
      include: {
        api: {
          select: {
            id: true,
            name: true,
            title: true,
            description: true,
            category: true,
            securityLevel: true,
          },
        },
      },
    });
  }

  async removeApi(collectionId: string, apiId: string, userId: string) {
    const collection = await this.prisma.collection.findFirst({
      where: { id: collectionId, userId },
    });

    if (!collection) {
      throw new NotFoundException(
        await this.i18n.translate('messages.collection.not_found'),
      );
    }

    return this.prisma.collectionApi.delete({
      where: {
        collectionId_apiId: {
          collectionId,
          apiId,
        },
      },
    });
  }
}