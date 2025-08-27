import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCollectionDto {
  @ApiProperty({ example: 'My API Collection', description: 'Collection name' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'A collection of my favorite APIs', description: 'Collection description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: false, description: 'Is collection public', required: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}