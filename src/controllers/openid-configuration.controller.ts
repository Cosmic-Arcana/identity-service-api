import { Controller, Get } from '@nestjs/common';
import { config } from 'src/common/env/config';
import { OAuthEndpoint } from '../decorators/oauth-endpoint.decorator';
import { OAuthEndpointRegistry } from '../services/oauth-endpoint.registry';

@Controller('.well-known')
export class OpenIdConfigurationController {
  constructor(private readonly endpoints: OAuthEndpointRegistry) {}

  @Get('openid-configuration')
  @OAuthEndpoint('openid_configuration')
  configuration() {
    const { openid_configuration: _self, ...endpoints } = this.endpoints.all();
    return { issuer: config.issuer, ...endpoints };
  }
}
