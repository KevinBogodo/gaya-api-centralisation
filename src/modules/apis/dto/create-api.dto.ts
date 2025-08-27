import { IsString, IsOptional, IsEnum, IsBoolean, IsNumber, IsArray, IsObject, IsUrl } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { SecurityLevel, SourceType } from '@prisma/client';

export class CreateApiDto {
  @ApiProperty({ example: 'My API', description: 'API name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'A comprehensive API for managing resources', description: 'API description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'authentication', description: 'API category', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ enum: SecurityLevel, example: SecurityLevel.INTERNAL, description: 'Security level' })
  @IsEnum(SecurityLevel)
  securityLevel: SecurityLevel;

  @ApiProperty({ enum: SourceType, example: SourceType.URL, description: 'Source type' })
  @IsEnum(SourceType)
  sourceType: SourceType;

  @ApiProperty({ example: 'https://api.example.com/swagger.json', description: 'Source URL (required for URL type)', required: false })
  @IsOptional()
  @IsUrl()
  sourceUrl?: string;

  @ApiProperty({ description: 'Swagger JSON (required for UPLOAD type)', required: false })
  @IsOptional()
  @IsObject()
  swaggerJson?: any;

  @ApiProperty({ description: 'Additional metadata', required: false })
  @IsOptional()
  @IsObject()
  metadata?: any;

  @ApiProperty({ example: ['rest', 'json'], description: 'Tags', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ example: true, description: 'Enable synchronization', required: false })
  @IsOptional()
  @IsBoolean()
  syncEnabled?: boolean;

  @ApiProperty({ example: 60, description: 'Sync interval in minutes', required: false })
  @IsOptional()
  @IsNumber()
  syncInterval?: number;
}