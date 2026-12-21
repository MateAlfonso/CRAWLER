import { ApiProperty } from '@nestjs/swagger';
import { SNAPSHOT_STATUSES, type SnapshotStatus } from '../schemas/snapshot.schema.js';

export class PageErrorDto {
  @ApiProperty()
  url: string;

  @ApiProperty()
  message: string;
}

export class SnapshotResponseDto {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  siteId: string;

  @ApiProperty({ enum: SNAPSHOT_STATUSES })
  status: SnapshotStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  startedAt: string;

  @ApiProperty({ type: String, format: 'date-time', required: false })
  finishedAt?: string;

  @ApiProperty()
  pagesVisited: number;

  @ApiProperty()
  documentCount: number;

  @ApiProperty({ description: 'Se cortó por el tope de páginas o de tiempo' })
  limitReached: boolean;

  @ApiProperty({ required: false })
  error?: string;

  @ApiProperty({ type: PageErrorDto, isArray: true })
  pageErrors: PageErrorDto[];
}

export class CrawledDocumentResponseDto {
  @ApiProperty()
  _id: string;

  @ApiProperty()
  url: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  data: Record<string, unknown>;
}
