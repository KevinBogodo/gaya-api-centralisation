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
import { CollectionsService } from './collections.service';
import { CreateCollectionDto } from './dto/create-collection.dto';
import { UpdateCollectionDto } from './dto/update-collection.dto';
import { AddApiToCollectionDto } from './dto/add-api-to-collection.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Permissions } from '../../common/decorators/permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { Resource, Action, Scope } from '../../common/constants/permissions.constants';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ApiQuery } from '@nestjs/swagger';

@ApiTags('collections')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Post()
  @Permissions({ resource: Resource.COLLECTION, action: Action.CREATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Create a new collection' })
  @ApiResponse({ status: 201, description: 'Collection created successfully' })
  create(@Body() createCollectionDto: CreateCollectionDto, @CurrentUser() user) {
    return this.collectionsService.create(createCollectionDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get collections with pagination' })
  @ApiResponse({ status: 200, description: 'Collections retrieved successfully' })
  @ApiQuery({ name: 'public', required: false, description: 'Filtrer par visibilité (true/false)' })
  findAll(
    @Query() paginationDto: PaginationDto,
    @Query('public') isPublic?: string, 
    @CurrentUser() user?,
  ) {
    const publicFilter = isPublic === 'true' ? true : isPublic === 'false' ? false : undefined;
    return this.collectionsService.findAll({
      page: paginationDto.page || 1,
      size: paginationDto.size || 10,
      userId: user?.id,
      isPublic: publicFilter,
    });
  }

  @Get('public')
  @Public()
  @ApiOperation({ summary: 'Get public collections with pagination' })
  @ApiResponse({ status: 200, description: 'Public collections retrieved successfully' })
  findPublic(@Query() paginationDto: PaginationDto) {
    return this.collectionsService.findAll({
      page: paginationDto.page || 1,
      size: paginationDto.size || 10,
      isPublic: true,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get collection by ID' })
  @ApiResponse({ status: 200, description: 'Collection retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Collection not found' })
  findOne(@Param('id') id: string, @CurrentUser() user?) {
    return this.collectionsService.findOne(id, user?.id);
  }

  @Patch(':id')
  @Permissions({ resource: Resource.COLLECTION, action: Action.UPDATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Update collection' })
  @ApiResponse({ status: 200, description: 'Collection updated successfully' })
  update(@Param('id') id: string, @Body() updateCollectionDto: UpdateCollectionDto, @CurrentUser() user) {
    return this.collectionsService.update(id, updateCollectionDto, user.id);
  }

  @Delete(':id')
  @Permissions({ resource: Resource.COLLECTION, action: Action.DELETE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Delete collection' })
  @ApiResponse({ status: 200, description: 'Collection deleted successfully' })
  remove(@Param('id') id: string, @CurrentUser() user) {
    return this.collectionsService.remove(id, user.id);
  }

  @Post(':id/apis')
  @Permissions({ resource: Resource.COLLECTION, action: Action.UPDATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Add API to collection' })
  @ApiResponse({ status: 200, description: 'API added to collection' })
  addApi(@Param('id') id: string, @Body() addApiDto: AddApiToCollectionDto, @CurrentUser() user) {
    return this.collectionsService.addApi(id, addApiDto.apiId, user.id, addApiDto.notes);
  }

  @Delete(':id/apis/:apiId')
  @Permissions({ resource: Resource.COLLECTION, action: Action.UPDATE, scope: Scope.OWN })
  @ApiOperation({ summary: 'Remove API from collection' })
  @ApiResponse({ status: 200, description: 'API removed from collection' })
  removeApi(@Param('id') id: string, @Param('apiId') apiId: string, @CurrentUser() user) {
    return this.collectionsService.removeApi(id, apiId, user.id);
  }
}