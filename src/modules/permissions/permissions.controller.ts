import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PermissionsService } from './permissions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { Resource, Action } from '../../common/constants/permissions.constants';

@ApiTags('permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @Permissions({ resource: Resource.PERMISSION, action: Action.READ })
  @ApiOperation({ summary: 'Get all permissions' })
  @ApiResponse({ status: 200, description: 'Permissions retrieved successfully' })
  findAll() {
    return this.permissionsService.findAll();
  }

  @Get(':id')
  @Permissions({ resource: Resource.PERMISSION, action: Action.READ })
  @ApiOperation({ summary: 'Get permission by ID' })
  @ApiResponse({ status: 200, description: 'Permission retrieved successfully' })
  findOne(@Param('id') id: string) {
    return this.permissionsService.findOne(id);
  }

  @Get('resource/:resource')
  @Permissions({ resource: Resource.PERMISSION, action: Action.READ })
  @ApiOperation({ summary: 'Get permissions by resource' })
  @ApiResponse({ status: 200, description: 'Permissions retrieved successfully' })
  findByResource(@Param('resource') resource: string) {
    return this.permissionsService.findByResource(resource);
  }
}