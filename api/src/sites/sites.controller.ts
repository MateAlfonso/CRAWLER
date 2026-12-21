import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { AccountDocument } from '../accounts/schemas/account.schema.js';
import { CurrentAccount } from '../auth/current-account.decorator.js';
import { SitesService } from './sites.service.js';
import { CreateSiteDto } from './dto/create-site.dto.js';
import { SiteResponseDto } from './dto/site-response.dto.js';
import { UpdateSiteDto } from './dto/update-site.dto.js';

@ApiTags('sites')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Sin sesión' })
@Controller('sites')
export class SitesController {
  constructor(private readonly sitesService: SitesService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar un sitio (alta)' })
  @ApiCreatedResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Datos inválidos' })
  @ApiConflictResponse({ description: 'La URL ya está registrada' })
  create(@CurrentAccount() account: AccountDocument, @Body() createSiteDto: CreateSiteDto) {
    return this.sitesService.create(account._id, createSiteDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar los sitios de la cuenta logueada' })
  @ApiOkResponse({ type: SiteResponseDto, isArray: true })
  findAll(@CurrentAccount() account: AccountDocument) {
    return this.sitesService.findAll(account._id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un sitio por id' })
  @ApiOkResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Id inválido' })
  @ApiNotFoundResponse({ description: 'El sitio no existe' })
  findOne(@CurrentAccount() account: AccountDocument, @Param('id') id: string) {
    return this.sitesService.findOne(account._id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modificar un sitio' })
  @ApiOkResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Id o datos inválidos' })
  @ApiNotFoundResponse({ description: 'El sitio no existe' })
  @ApiConflictResponse({ description: 'La URL ya está registrada' })
  update(
    @CurrentAccount() account: AccountDocument,
    @Param('id') id: string,
    @Body() updateSiteDto: UpdateSiteDto,
  ) {
    return this.sitesService.update(account._id, id, updateSiteDto);
  }

  @Post(':id/run')
  @ApiOperation({ summary: 'Crawlear el sitio cuanto antes, sin esperar la frecuencia' })
  @ApiCreatedResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Id inválido' })
  @ApiNotFoundResponse({ description: 'El sitio no existe o está inactivo' })
  run(@CurrentAccount() account: AccountDocument, @Param('id') id: string) {
    return this.sitesService.runNow(account._id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un sitio (baja)' })
  @ApiOkResponse({ type: SiteResponseDto })
  @ApiBadRequestResponse({ description: 'Id inválido' })
  @ApiNotFoundResponse({ description: 'El sitio no existe' })
  remove(@CurrentAccount() account: AccountDocument, @Param('id') id: string) {
    return this.sitesService.remove(account._id, id);
  }
}
