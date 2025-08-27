import { IsString, IsOptional, IsNumber, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ example: 'custom_role', description: 'Role name (unique)' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Custom Role', description: 'Display name' })
  @IsString()
  displayName: string;

  @ApiProperty({ example: 'A custom role for specific users', description: 'Role description', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 50, description: 'Role priority (higher = more permissions)', required: false })
  @IsOptional()
  @IsNumber()
  priority?: number;

  @ApiProperty({ example: false, description: 'Is system role (protected)', required: false })
  @IsOptional()
  @IsBoolean()
  isSystem?: boolean;
}