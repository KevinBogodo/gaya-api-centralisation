import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Prisma, User } from '@prisma/client';
import { I18nService } from 'nestjs-i18n';
import { DEFAULT_ROLE } from '../../common/constants/roles.constants';
import { PaginatedResponse } from '../../common/dto/pagination.dto';
import { createPaginatedResponse, getPaginationParams } from '../../common/utils/pagination.util';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private i18n: I18nService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.findByEmail(createUserDto.email);
    if (existingUser) {
      throw new ConflictException(
        await this.i18n.translate('messages.auth.email_already_exists'),
      );
    }

    const defaultRole = await this.prisma.role.findUnique({
      where: { name: DEFAULT_ROLE },
    });

    return this.prisma.user.create({
      data: {
        ...createUserDto,
        userRoles: defaultRole ? {
          create: {
            roleId: defaultRole.id,
          },
        } : undefined,
      },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async findAll(params?: {
    page?: number;
    size?: number;
    search?: string;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<PaginatedResponse<any>> {
    const { page = 1, size = 10, search, orderBy } = params || {};
    
    const { skip, take } = getPaginationParams(page, size);

    const where: Prisma.UserWhereInput = search ? {
      OR: [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ],
    } : {};

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take,
        where,
        orderBy: orderBy || { createdAt: 'desc' },
        include: {
          userRoles: {
            include: {
              role: true,
            },
          },
        },
      }),
      this.prisma.user.count({ where }),
    ]);

    return createPaginatedResponse(users, total, page, size);
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
        directPermissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(
        await this.i18n.translate('messages.user.not_found'),
      );
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.findByEmail(updateUserDto.email);
      if (existingUser) {
        throw new ConflictException(
          await this.i18n.translate('messages.auth.email_already_exists'),
        );
      }
    }

    return this.prisma.user.update({
      where: { id },
      data: updateUserDto,
      include: {
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async assignRole(userId: string, roleId: string, assignedBy?: string) {
    const user = await this.findOne(userId);
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
    });

    if (!role) {
      throw new NotFoundException(
        await this.i18n.translate('messages.role.not_found'),
      );
    }

    const existingUserRole = await this.prisma.userRole.findUnique({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
    });

    if (existingUserRole) {
      throw new ConflictException(
        await this.i18n.translate('messages.role.already_assigned'),
      );
    }

    await this.prisma.userRole.create({
      data: {
        userId,
        roleId,
        assignedBy,
      },
    });

    return this.findOne(userId);
  }

  async removeRole(userId: string, roleId: string) {
    await this.findOne(userId);

    await this.prisma.userRole.delete({
      where: {
        userId_roleId: {
          userId,
          roleId,
        },
      },
    });

    return this.findOne(userId);
  }

  async getUserPermissions(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
        directPermissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(
        await this.i18n.translate('messages.user.not_found'),
      );
    }

    const rolePermissions = user.userRoles.flatMap(ur =>
      ur.role.rolePermissions.map(rp => rp.permission)
    );

    const directPermissions = user.directPermissions.map(dp => dp.permission);

    const allPermissions = [...rolePermissions, ...directPermissions];
    
    const uniquePermissions = allPermissions.filter(
      (permission, index, self) =>
        index === self.findIndex(p => p.id === permission.id)
    );

    return uniquePermissions;
  }
}