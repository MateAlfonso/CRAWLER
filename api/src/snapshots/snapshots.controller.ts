import { Controller, Get, Inject, Param } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { AccountDocument } from '../accounts/schemas/account.schema.js';
import { CurrentAccount } from '../auth/current-account.decorator.js';
import { CrawledDocumentResponseDto, SnapshotResponseDto } from './dto/snapshot-response.dto.js';
import { SnapshotsService } from './snapshots.service.js';

@ApiTags('snapshots')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Sin sesión' })
@ApiBadRequestResponse({ description: 'Id inválido' })
@Controller()
export class SnapshotsController {
  constructor(@Inject(SnapshotsService) private readonly snapshotsService: SnapshotsService) {}

  @Get('sites/:id/snapshots')
  @ApiOperation({ summary: 'Listar los snapshots de un sitio, del más nuevo al más viejo' })
  @ApiOkResponse({ type: SnapshotResponseDto, isArray: true })
  findBySite(@CurrentAccount() account: AccountDocument, @Param('id') id: string) {
    return this.snapshotsService.findBySite(account._id, id);
  }

  @Get('snapshots/:id/documents')
  @ApiOperation({ summary: 'Listar los documentos extraídos en un snapshot' })
  @ApiOkResponse({ type: CrawledDocumentResponseDto, isArray: true })
  findDocuments(@CurrentAccount() account: AccountDocument, @Param('id') id: string) {
    return this.snapshotsService.findDocuments(account._id, id);
  }
}
