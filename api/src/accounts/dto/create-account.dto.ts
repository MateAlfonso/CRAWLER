import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({ example: 'Pepe Alfonso' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Pepe@example.com' })
  @IsEmail()
  email: string;
}
