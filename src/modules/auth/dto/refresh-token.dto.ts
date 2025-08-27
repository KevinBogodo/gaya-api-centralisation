import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RefreshTokenDto {
  @ApiProperty({ 
    description: 'Refresh token',
    example: 'abc123def456...'
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;
}

export class RevokeTokenDto {
  @ApiProperty({ 
    description: 'Refresh token to revoke',
    example: 'abc123def456...'
  })
  @IsString()
  @IsNotEmpty()
  refresh_token: string;
}