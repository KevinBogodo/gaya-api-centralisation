import { IsString, IsOptional, IsNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'authentication', description: 'Category name (unique)' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Authentication', description: 'Display name' })
  @IsString()
  displayName: string;

  @ApiProperty({ example: 'APIs related to authentication and authorization', description: 'Category description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'parent-category-id', description: 'Parent category ID', required: false })
  @IsOptional()
  @IsString()
  parentId?: string;

  @ApiProperty({ example: 1, description: 'Display order', required: false })
  @IsOptional()
  @IsNumber()
  order?: number;

  @ApiProperty({ example: '🔐', description: 'Icon or emoji', required: false })
  @IsOptional()
  @IsString()
  icon?: string;

  @ApiProperty({ example: '#ff5722', description: 'Color code', required: false })
  @IsOptional()
  @IsString()
  color?: string;
}