import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ApisService } from './apis.service';
import { CreateApiDto } from './dto/create-api.dto';
import { UpdateApiDto } from './dto/update-api.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Resource, Action, Scope } from '../../common/constants/permissions.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ApiQuery } from '@nestjs/swagger';

@ApiTags('apis')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('apis')
export class ApisController {
  constructor(private readonly apisService: ApisService) {}

  @Post()
  @Permissions({ resource: Resource.API, action: Action.CREATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Create a new API' })
  @ApiResponse({ status: 201, description: 'API created successfully' })
  create(@Body() createApiDto: CreateApiDto, @CurrentUser() user) {
    return this.apisService.create(createApiDto, user.id);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'Get all APIs with pagination' })
  @ApiResponse({ status: 200, description: 'APIs retrieved successfully' })
  @ApiQuery({ name: 'search', required: false, description: 'Rechercher dans name, title, description, tags' })
  @ApiQuery({ name: 'category', required: false, description: 'Filtrer par catégorie' })
  @ApiQuery({ name: 'securityLevel', required: false, description: 'Filtrer par niveau de sécurité' })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('securityLevel') securityLevel?: string,
    @CurrentUser() user?,
  ) {
    return this.apisService.findAll({
      page: paginationDto.page || 1,
      size: paginationDto.size || 10,
      search,
      category,
      securityLevel,
      userId: user?.id,
    });
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get API by ID' })
  @ApiResponse({ status: 200, description: 'API retrieved successfully' })
  @ApiResponse({ status: 404, description: 'API not found' })
  findOne(@Param('id') id: string, @CurrentUser() user?) {
    return this.apisService.findOne(id, user?.id);
  }

  @Patch(':id')
  @Permissions({ resource: Resource.API, action: Action.UPDATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Update API' })
  @ApiResponse({ status: 200, description: 'API updated successfully' })
  update(@Param('id') id: string, @Body() updateApiDto: UpdateApiDto, @CurrentUser() user) {
    return this.apisService.update(id, updateApiDto, user.id);
  }

  @Delete(':id')
  @Permissions({ resource: Resource.API, action: Action.DELETE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Delete API' })
  @ApiResponse({ status: 200, description: 'API deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user) {
    return this.apisService.remove(id, user.id);
  }

  @Post(':id/sync')
  @Permissions({ resource: Resource.API, action: Action.UPDATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Sync API from source' })
  @ApiResponse({ status: 200, description: 'API synchronized successfully' })
  syncApi(@Param('id') id: string, @CurrentUser() user) {
    return this.apisService.syncApi(id, user.id);
  }

  @Post(':id/favorite')
  @ApiOperation({ summary: 'Toggle API favorite' })
  @ApiResponse({ status: 200, description: 'Favorite status toggled' })
  toggleFavorite(@Param('id') id: string, @CurrentUser() user) {
    return this.apisService.toggleFavorite(id, user.id);
  }
}