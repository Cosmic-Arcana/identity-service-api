import { Body, Controller, Delete, Get, Post } from '@nestjs/common';
import { AccountScope, CurrentUser, Public, RequireScopes } from '@cosmic-arcana/sdk';
import { IdentityCredentialsService } from '../users/identity-credentials.service.js';

@Controller('account')
export class AccountController {
  constructor(private readonly credentials: IdentityCredentialsService) {}

  @Post('register')
  @Public()
  register(@Body() body: unknown) {
    return this.credentials.register(body);
  }

  @Post('login')
  @Public()
  login(@Body() body: unknown) {
    return this.credentials.login(body);
  }

  @Get('me')
  account(@CurrentUser() userId: string) {
    return this.credentials.account(userId);
  }

  @Delete()
  @RequireScopes([AccountScope.DELETE])
  async delete(@CurrentUser() userId: string): Promise<{ deleted: true }> {
    await this.credentials.deleteAccount(userId);
    return { deleted: true };
  }
}
