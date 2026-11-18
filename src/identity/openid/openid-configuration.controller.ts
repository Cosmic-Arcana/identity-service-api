import { Controller, Get } from '@nestjs/common';
import { Public } from '@cosmic-arcana/sdk';
import { config } from 'src/shared/common/env/config';
import { OAuthEndpoint } from '../../shared/decorators/oauth-endpoint.decorator';
import { OAuthEndpointRegistry } from '../oauth/services/oauth-endpoint.registry';

@Public()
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
