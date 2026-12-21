import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';
import { AccountsService } from '../accounts/accounts.service.js';
import { AuthService } from './auth.service.js';

const DOMAIN = 'tenant.example.com';
const AUDIENCE = 'https://api.example.com';

describe('AuthService', async () => {
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const other = await generateKeyPair('RS256');
  const jwks = createLocalJWKSet({ keys: [await exportJWK(publicKey)] });
  const account = { auth0Id: 'auth0|1' };
  const findByAuth0Id = vi.fn();
  const createFromAuth0 = vi.fn();
  const service = new AuthService(
    new ConfigService({ AUTH0_DOMAIN: DOMAIN, AUTH0_AUDIENCE: AUDIENCE }),
    jwks,
    { findByAuth0Id, createFromAuth0 } as unknown as AccountsService,
  );

  function sign({ issuer = `https://${DOMAIN}/`, audience = AUDIENCE, exp = '1h', key = privateKey } = {}) {
    return new SignJWT()
      .setProtectedHeader({ alg: 'RS256' })
      .setSubject('auth0|1')
      .setIssuer(issuer)
      .setAudience(audience)
      .setExpirationTime(exp)
      .sign(key);
  }

  beforeEach(() => {
    findByAuth0Id.mockReset().mockResolvedValue(account);
    createFromAuth0.mockReset().mockResolvedValue(account);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('acepta un token válido', async () => {
    await expect(service.authenticate(await sign())).resolves.toBe(account);
    expect(findByAuth0Id).toHaveBeenCalledWith('auth0|1');
    expect(createFromAuth0).not.toHaveBeenCalled();
  });

  it.each([
    ['vencido', { exp: '-1h' }],
    ['de otro issuer', { issuer: 'https://otro.example.com/' }],
    ['de otra audience', { audience: 'https://otra.example.com' }],
    ['firmado con otra clave', { key: other.privateKey }],
  ])('rechaza un token %s', async (_name, options) => {
    await expect(service.authenticate(await sign(options))).rejects.toThrow(UnauthorizedException);
    expect(findByAuth0Id).not.toHaveBeenCalled();
  });

  it('rechaza algo que no es un token', async () => {
    await expect(service.authenticate('abc')).rejects.toThrow(UnauthorizedException);
  });

  it('crea la cuenta en el primer ingreso', async () => {
    findByAuth0Id.mockResolvedValue(null);
    vi.stubGlobal('fetch', async () => Response.json({ email: 'a@example.com' }));
    await service.authenticate(await sign());
    expect(createFromAuth0).toHaveBeenCalledWith('auth0|1', {
      email: 'a@example.com',
      name: 'a@example.com',
    });
  });
});
