import { ApiProperty } from '@nestjs/swagger';

// Forma en la que la API devuelve un sitio. Solo documenta: OpenAPI no puede
// deducirla del Document de Mongoose, y el front genera sus tipos a partir de acá.
export class SiteResponseDto {
  @ApiProperty({ example: '64b8f0c2e4b0f1a2c3d4e5f7' })
  _id: string;

  @ApiProperty({ example: 'My Site' })
  name: string;

  @ApiProperty({ example: 'https://www.example.com' })
  url: string;

  @ApiProperty({ example: 3 })
  depth: number;

  @ApiProperty({ example: 24, description: 'Cada cuántas horas se re-visita' })
  frequency: number;

  @ApiProperty()
  extractionScript: string;

  @ApiProperty({ required: false })
  pageResolverScript?: string;

  @ApiProperty({ example: true })
  active: boolean;

  @ApiProperty({ example: '64b8f0c2e4b0f1a2c3d4e5f6' })
  accountId: string;

  @ApiProperty({ type: String, format: 'date-time', required: false })
  nextRunAt?: string;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: string;

  @ApiProperty({ type: String, format: 'date-time' })
  updatedAt: string;
}
