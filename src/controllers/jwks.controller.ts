import { Controller, Get } from '@nestjs/common';
import { getPublicJwks } from 'src/adapters/signing-key';
import { OAuthEndpoint } from '../decorators/oauth-endpoint.decorator';

@Controller('.well-known')
export class JwksController {
  @Get('jwks.json')
  @OAuthEndpoint('jwks_uri')
  jwks() {
    return getPublicJwks();
  }
}
