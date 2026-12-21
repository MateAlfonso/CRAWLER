import { ApiProperty } from '@nestjs/swagger';

export class AccountResponseDto {
  @ApiProperty({ example: '64b8f0c2e4b0f1a2c3d4e5f6' })
  _id: string;

  @ApiProperty({ example: 'Pepe Alfonso' })
  name: string;

  @ApiProperty({ example: 'pepe@example.com' })
  email: string;

  @ApiProperty()
  apiKey: string;
}
