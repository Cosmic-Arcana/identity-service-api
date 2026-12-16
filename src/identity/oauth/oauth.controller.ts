import { Body, Controller, Post } from '@nestjs/common';
import { Public } from '@cosmic-arcana/sdk';
import { OAuthEndpoint } from '../../shared/decorators/oauth-endpoint.decorator.js';
import { OboTokenExchangeService } from './services/obo-token-exchange.service.js';
import { IdentityCredentialsService } from '../../users/identity-credentials.service.js';
import { REFRESH_TOKEN_GRANT } from '@cosmic-arcana/sdk';

@Public()
@Controller()
export class OAuthController {
  constructor(
    private readonly oboTokenExchange: OboTokenExchangeService,
    private readonly credentials: IdentityCredentialsService,
  ) {}

  @Post('oauth2/token')
  @OAuthEndpoint('token_endpoint')
  token(@Body() body: unknown) {
    if (
      typeof body === 'object' &&
      body !== null &&
      (body as Record<string, unknown>).grant_type === REFRESH_TOKEN_GRANT
    ) {
      return this.credentials.refresh(body);
    }
    return this.oboTokenExchange.exchange(body);
  }

  @Post('oauth2/revoke')
  @OAuthEndpoint('revocation_endpoint')
  revoke(@Body() body: unknown) {
    return this.credentials.revoke(body).then(() => ({}));
  }
}
