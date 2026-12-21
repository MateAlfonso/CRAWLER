import {
  ForbiddenException,
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { errors, jwtVerify, type JWTVerifyGetKey } from 'jose';
import { AccountsService } from '../accounts/accounts.service.js';

// Claves públicas con las que Auth0 firma los tokens.
export const JWKS = 'AUTH0_JWKS';

@Injectable()
export class AuthService {
  private readonly issuer: string;
  private readonly audience: string;

  constructor(
    @Inject(ConfigService) config: ConfigService,
    @Inject(JWKS) private readonly jwks: JWTVerifyGetKey,
    @Inject(AccountsService) private readonly accountsService: AccountsService,
  ) {
    this.issuer = `https://${config.getOrThrow<string>('AUTH0_DOMAIN')}/`;
    this.audience = config.getOrThrow<string>('AUTH0_AUDIENCE');
  }

  async authenticate(token: string) {
    const auth0Id = await this.verify(token);
    const existing = await this.accountsService.findByAuth0Id(auth0Id);
    if (existing) return existing;

    // Primer ingreso: el token solo trae el id, el resto se le pide a Auth0.
    const profile = await this.fetchProfile(token);
    return this.accountsService.createFromAuth0(auth0Id, profile);
  }

  private async verify(token: string): Promise<string> {
    try {
      const { payload } = await jwtVerify(token, this.jwks, {
        issuer: this.issuer,
        audience: this.audience,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
      });
      return payload.sub as string;
    } catch (error) {
      if (error instanceof errors.JWKSTimeout) {
        throw new ServiceUnavailableException('Could not reach Auth0');
      }
      if (error instanceof errors.JOSEError) {
        throw new UnauthorizedException('Invalid token');
      }
      throw error;
    }
  }

  private async fetchProfile(token: string) {
    const response = await fetch(`${this.issuer}userinfo`, {
      headers: { authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    }).catch(() => null);
    if (!response?.ok) {
      throw new ServiceUnavailableException('Could not read the Auth0 profile');
    }

    const profile = (await response.json()) as { name?: string; email?: string };
    if (!profile.email) {
      throw new ForbiddenException('The Auth0 user has no email');
    }
    return { email: profile.email, name: profile.name ?? profile.email };
  }
}
