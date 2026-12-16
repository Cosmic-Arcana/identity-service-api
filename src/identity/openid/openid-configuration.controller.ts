import { Controller, Get } from '@nestjs/common';
import { Public } from '@cosmic-arcana/sdk';
import { config } from '../../shared/common/env/config.js';
import { OAuthEndpoint } from '../../shared/decorators/oauth-endpoint.decorator.js';
import { OAuthEndpointRegistry } from '../oauth/services/oauth-endpoint.registry.js';

@Public()
@Controller('.well-known')
export class OpenIdConfigurationController {
  constructor(private readonly endpoints: OAuthEndpointRegistry) {}

  @Get('openid-configuration')
  @OAuthEndpoint('openid_configuration')
  configuration() {
    const endpoints = { ...this.endpoints.all() };
    delete endpoints.openid_configuration;
    return { issuer: config.issuer, ...endpoints };
  }
}
