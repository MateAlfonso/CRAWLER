import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { createRemoteJWKSet } from 'jose';
import { AccountsModule } from '../accounts/accounts.module.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService, JWKS } from './auth.service.js';

@Module({
  imports: [AccountsModule],
  providers: [
    AuthService,
    {
      provide: JWKS,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createRemoteJWKSet(
          new URL(`https://${config.getOrThrow<string>('AUTH0_DOMAIN')}/.well-known/jwks.json`),
        ),
    },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}
