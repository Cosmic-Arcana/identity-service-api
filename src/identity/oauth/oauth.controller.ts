import { Controller, Get, Post } from '@nestjs/common';
import { Public } from '@cosmic-arcana/sdk';
import { OAuthEndpoint } from '../../shared/decorators/oauth-endpoint.decorator';

@Public()
@Controller()
export class OAuthController {
  @Get('authorize')
  @OAuthEndpoint('authorization_endpoint')
  authorize() {}

  // Switches on grant_type: authorization_code, refresh_token (user), client_credentials (agent).
  @Post('oauth2/token')
  @OAuthEndpoint('token_endpoint')
  token() {}

  @Post('oauth2/revoke')
  @OAuthEndpoint('revocation_endpoint')
  revoke() {}
}
