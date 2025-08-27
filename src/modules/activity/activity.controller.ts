import {
  Controller,
  Get,
  UseGuards,
  Query,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ActivityService } from './activity.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Resource, Action, Scope } from '../../common/constants/permissions.constants';
import { ActivityType } from '@prisma/client';

@ApiTags('activity')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('activity')
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get()
  @Permissions({ resource: Resource.SYSTEM, action: Action.READ })
  @ApiOperation({ summary: 'Get all activities (admin only)' })
  @ApiResponse({ status: 200, description: 'Activities retrieved successfully' })
  findAll(
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('userId') userId?: string,
    @Query('apiId') apiId?: string,
    @Query('action') action?: ActivityType,
  ) {
    const where: any = {};
    
    if (userId) where.userId = userId;
    if (apiId) where.apiId = apiId;
    if (action) where.action = action;

    return this.activityService.findAll({
      skip: skip ? parseInt(skip, 10) : undefined,
      take: take ? parseInt(take, 10) : undefined,
      where,
    });
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user activities' })
  @ApiResponse({ status: 200, description: 'User activities retrieved successfully' })
  findMyActivities(
    @CurrentUser() user,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('action') action?: ActivityType,
  ) {
    return this.activityService.findByUser(user.id, {
      skip: skip ? parseInt(skip, 10) : undefined,
      take: take ? parseInt(take, 10) : undefined,
      action,
    });
  }

  @Get('api/:apiId')
  @Permissions({ resource: Resource.API, action: Action.READ, scope: Scope.ALL })
  @ApiOperation({ summary: 'Get activities for specific API' })
  @ApiResponse({ status: 200, description: 'API activities retrieved successfully' })
  findApiActivities(
    @Param('apiId') apiId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('action') action?: ActivityType,
  ) {
    return this.activityService.findByApi(apiId, {
      skip: skip ? parseInt(skip, 10) : undefined,
      take: take ? parseInt(take, 10) : undefined,
      action,
    });
  }

  @Get('stats')
  @Permissions({ resource: Resource.SYSTEM, action: Action.READ })
  @ApiOperation({ summary: 'Get activity statistics (admin only)' })
  @ApiResponse({ status: 200, description: 'Activity statistics retrieved successfully' })
  getStats(@Query('userId') userId?: string) {
    return this.activityService.getActivityStats(userId);
  }

  @Get('my/stats')
  @ApiOperation({ summary: 'Get current user activity statistics' })
  @ApiResponse({ status: 200, description: 'User activity statistics retrieved successfully' })
  getMyStats(@CurrentUser() user) {
    return this.activityService.getActivityStats(user.id);
  }
}