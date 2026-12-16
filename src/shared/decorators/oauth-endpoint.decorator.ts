import { DiscoveryService } from '@nestjs/core';

export type OAuthEndpointField =
  | 'authorization_endpoint'
  | 'token_endpoint'
  | 'revocation_endpoint'
  | 'userinfo_endpoint'
  | 'jwks_uri'
  | 'openid_configuration';

export const OAuthEndpoint = DiscoveryService.createDecorator<OAuthEndpointField>();
