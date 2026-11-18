import { Controller, Delete, Get, Post, Put } from '@nestjs/common';
import { AgentScope, CurrentUser, RequireScopes } from '@cosmic-arcana/sdk';

@Controller('agents')
export class AgentsController {
  @Post()
  @RequireScopes([AgentScope.CREATE])
  create(@CurrentUser() userId: string) {}

  @Get()
  @RequireScopes([AgentScope.READ])
  list(@CurrentUser() userId: string) {}

  @Put(':id/consent')
  @RequireScopes([AgentScope.GRANT])
  grant(@CurrentUser() userId: string) {}

  @Delete(':id/consent')
  @RequireScopes([AgentScope.REVOKE])
  revoke(@CurrentUser() userId: string) {}
}
