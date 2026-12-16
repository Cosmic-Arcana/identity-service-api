import { Controller, Get } from '@nestjs/common';
import { Public } from '@cosmic-arcana/sdk';
import { getPublicJwks } from '../../infrastructure/cryptography/signing-key.js';
import { OAuthEndpoint } from '../../shared/decorators/oauth-endpoint.decorator.js';

@Public()
@Controller('.well-known')
export class JwksController {
  @Get('jwks.json')
  @OAuthEndpoint('jwks_uri')
  jwks() {
    return getPublicJwks();
  }
}
