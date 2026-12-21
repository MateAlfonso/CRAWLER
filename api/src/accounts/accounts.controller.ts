import { Controller, Get, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentAccount } from '../auth/current-account.decorator.js';
import { AccountsService } from './accounts.service.js';
import { AccountResponseDto } from './dto/account-response.dto.js';
import type { AccountDocument } from './schemas/account.schema.js';

// Las cuentas se crean solas en el primer login; cada una accede solo a sí misma.
@ApiTags('accounts')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Sin sesión' })
@Controller('accounts')
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get('me')
  @ApiOperation({ summary: 'Obtener la cuenta logueada' })
  @ApiOkResponse({ type: AccountResponseDto })
  findMe(@CurrentAccount() account: AccountDocument) {
    return account;
  }

  @Post('me/regenerate-api-key')
  @ApiOperation({ summary: 'Regenerar el API Key de la cuenta logueada' })
  @ApiCreatedResponse({ type: AccountResponseDto })
  regenerateApiKey(@CurrentAccount() account: AccountDocument) {
    return this.accountsService.regenerateApiKey(account._id);
  }
}
