import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CLIENT_CREDENTIALS_GRANT } from '@cosmic-arcana/sdk';
import * as argon2 from 'argon2';
import { createPublicKey } from 'node:crypto';
import { jwtVerify } from 'jose';
import { Repository } from 'typeorm';
import { AIAgentEntity } from '../../../agents/domain/ai-agent.entity.js';
import { config } from '../../../shared/common/env/config.js';
import { getUserSigningKey } from '../../../infrastructure/cryptography/signing-key.js';
import { AGENT_TOKEN_TTL_SECONDS, JWTSigner } from '../../services/jwt-signer.js';

export interface AgentTokenResult {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
}

/** Proves who an agent is: with its client credentials, or with the access token those earned. */
@Injectable()
export class AgentAuthenticator {
  constructor(
    @InjectRepository(AIAgentEntity) private readonly agents: Repository<AIAgentEntity>,
    private readonly jwtSigner: JWTSigner,
  ) {}

  /** The client_credentials grant: client id and secret in, a short agent access token out. */
  async issueToken(input: unknown): Promise<AgentTokenResult> {
    if (typeof input !== 'object' || input === null) {
      throw new BadRequestException('invalid client credentials request');
    }
    const body = input as Record<string, unknown>;
    if (
      body.grant_type !== CLIENT_CREDENTIALS_GRANT ||
      typeof body.client_id !== 'string' ||
      typeof body.client_secret !== 'string'
    ) {
      throw new BadRequestException('invalid client credentials request');
    }
    const agent = await this.fromCredentials(body.client_id, body.client_secret);
    return {
      access_token: await this.jwtSigner.signAgent(agent.id),
      token_type: 'Bearer',
      expires_in: AGENT_TOKEN_TTL_SECONDS,
    };
  }

  async fromCredentials(clientId: string, clientSecret: string): Promise<AIAgentEntity> {
    const agent = await this.agents.findOne({ where: { id: clientId } });
    if (
      !agent ||
      agent.revokedAt ||
      !(await this.matchesSecret(clientSecret, agent.clientSecretHash))
    ) {
      throw new UnauthorizedException('invalid client credentials');
    }
    return agent;
  }

  /** The RFC 8693 actor token: the agent's own access token, never one that already delegates. */
  async fromActorToken(token: string): Promise<AIAgentEntity> {
    let agentId: string;
    try {
      const key = await getUserSigningKey();
      const { payload } = await jwtVerify(token, createPublicKey(key.privateKey), {
        algorithms: ['RS256'],
        issuer: config.issuer,
        audience: config.audience.IDENTITY,
        clockTolerance: 5,
      });
      if (
        typeof payload.sub !== 'string' ||
        !payload.sub ||
        payload.act ||
        payload.client_id !== payload.sub
      ) {
        throw new Error('not an agent token');
      }
      agentId = payload.sub;
    } catch {
      throw new UnauthorizedException('invalid actor token');
    }
    const agent = await this.agents.findOne({ where: { id: agentId } });
    if (!agent || agent.revokedAt) {
      throw new UnauthorizedException('invalid actor token');
    }
    return agent;
  }

  private async matchesSecret(secret: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, secret);
    } catch {
      return false;
    }
  }
}
