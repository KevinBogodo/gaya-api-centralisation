import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddApiToCollectionDto {
  @ApiProperty({ example: 'api-id', description: 'API ID' })
  @IsString()
  apiId: string;

  @ApiProperty({ example: 'This API is useful for...', description: 'Notes about this API', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}