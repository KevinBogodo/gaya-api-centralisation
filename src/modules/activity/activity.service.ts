import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ActivityType, Prisma } from '@prisma/client';

@Injectable()
export class ActivityService {
  constructor(private prisma: PrismaService) {}

  async createActivity(
    userId: string,
    action: ActivityType,
    details?: any,
    apiId?: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    return this.prisma.activity.create({
      data: {
        userId,
        action,
        details,
        apiId,
        ipAddress,
        userAgent,
      },
    });
  }

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.ActivityWhereInput;
    orderBy?: Prisma.ActivityOrderByWithRelationInput;
  }) {
    const { skip, take, where, orderBy } = params || {};
    
    return this.prisma.activity.findMany({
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
        api: {
          select: {
            id: true,
            name: true,
            title: true,
          },
        },
      },
    });
  }

  async findByUser(userId: string, params?: {
    skip?: number;
    take?: number;
    action?: ActivityType;
  }) {
    const { skip, take, action } = params || {};
    
    return this.findAll({
      skip,
      take,
      where: {
        userId,
        ...(action && { action }),
      },
    });
  }

  async findByApi(apiId: string, params?: {
    skip?: number;
    take?: number;
    action?: ActivityType;
  }) {
    const { skip, take, action } = params || {};
    
    return this.findAll({
      skip,
      take,
      where: {
        apiId,
        ...(action && { action }),
      },
    });
  }

  async getActivityStats(userId?: string) {
    const where = userId ? { userId } : {};
    
    const totalActivities = await this.prisma.activity.count({ where });
    
    const activitiesByType = await this.prisma.activity.groupBy({
      by: ['action'],
      where,
      _count: {
        action: true,
      },
    });

    const recentActivities = await this.findAll({
      where,
      take: 10,
    });

    return {
      totalActivities,
      activitiesByType: activitiesByType.map(item => ({
        action: item.action,
        count: item._count.action,
      })),
      recentActivities,
    };
  }
}