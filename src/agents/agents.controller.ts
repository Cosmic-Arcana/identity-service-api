import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { AgentScope, CurrentUser, DELEGABLE_SCOPES, RequireScopes } from '@cosmic-arcana/sdk';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { Repository } from 'typeorm';
import { AIAgentEntity } from './domain/ai-agent.entity.js';

@Controller('agents')
export class AgentsController {
  private readonly delegableScopes = new Set<string>(DELEGABLE_SCOPES);

  constructor(
    @InjectRepository(AIAgentEntity) private readonly agents: Repository<AIAgentEntity>,
  ) {}

  @Post()
  @RequireScopes([AgentScope.CREATE])
  async create(
    @CurrentUser() userId: string,
    @Body() body: { name?: unknown; requestedScopes?: unknown },
  ) {
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const requestedScopes = this.parseScopes(body?.requestedScopes);
    if (name.length === 0 || name.length > 80) {
      throw new BadRequestException('name must contain 1-80 characters');
    }

    const clientSecret = randomBytes(32).toString('base64url');
    const agent = await this.agents.save(
      this.agents.create({
        ownerId: userId,
        name,
        clientSecretHash: await argon2.hash(clientSecret),
        requestedScopes,
        grantedScopes: [],
        revokedAt: null,
      }),
    );
    return {
      clientId: agent.id,
      clientSecret,
      name: agent.name,
      requestedScopes: agent.requestedScopes,
      grantedScopes: agent.grantedScopes,
      createdAt: agent.createdAt,
    };
  }

  @Get()
  @RequireScopes([AgentScope.READ])
  async list(@CurrentUser() userId: string) {
    const agents = await this.agents.find({
      where: { ownerId: userId },
      order: { createdAt: 'DESC' },
    });
    return agents.map(({ id, name, requestedScopes, grantedScopes, revokedAt, createdAt }) => ({
      id,
      name,
      requestedScopes,
      grantedScopes,
      revokedAt,
      createdAt,
    }));
  }

  @Put(':id/consent')
  @RequireScopes([AgentScope.GRANT])
  async grant(
    @CurrentUser() userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: { scopes?: unknown },
  ) {
    const agent = await this.findOwnedAgent(userId, id);
    const scopes = this.parseScopes(body?.scopes);
    if (scopes.some((scope) => !agent.requestedScopes.includes(scope))) {
      throw new BadRequestException('consent may only grant requested scopes');
    }
    agent.grantedScopes = scopes;
    await this.agents.save(agent);
    return { id: agent.id, grantedScopes: agent.grantedScopes };
  }

  @Delete(':id/consent')
  @RequireScopes([AgentScope.REVOKE])
  async revoke(
    @CurrentUser() userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<{ id: string; revoked: true }> {
    const agent = await this.findOwnedAgent(userId, id);
    agent.revokedAt = new Date();
    await this.agents.save(agent);
    return { id: agent.id, revoked: true };
  }

  private async findOwnedAgent(userId: string, id: string): Promise<AIAgentEntity> {
    const agent = await this.agents.findOne({ where: { id, ownerId: userId } });
    if (!agent) throw new NotFoundException('agent not found');
    if (agent.revokedAt) throw new BadRequestException('agent is revoked');
    return agent;
  }

  private parseScopes(value: unknown): string[] {
    if (
      !Array.isArray(value) ||
      value.length === 0 ||
      value.some((scope) => typeof scope !== 'string' || !this.delegableScopes.has(scope))
    ) {
      throw new BadRequestException('scopes must be a non-empty list of delegable scopes');
    }
    return [...new Set(value as string[])];
  }
}
