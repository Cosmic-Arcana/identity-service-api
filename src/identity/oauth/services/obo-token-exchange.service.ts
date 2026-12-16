import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DELEGABLE_SCOPES,
  OBO_ACTOR_TOKEN_TYPE,
  OBO_SUBJECT_TOKEN_TYPE,
  OBO_TOKEN_EXCHANGE_GRANT,
  type DelegableScope,
} from '@cosmic-arcana/sdk';
import { createPublicKey } from 'node:crypto';
import { jwtVerify } from 'jose';
import { Repository } from 'typeorm';
import { AIAgentEntity } from '../../../agents/domain/ai-agent.entity.js';
import { config } from '../../../shared/common/env/config.js';
import { getUserSigningKey } from '../../../infrastructure/cryptography/signing-key.js';
import { JWTSigner } from '../../services/jwt-signer.js';
import { AgentAuthenticator } from './agent-authenticator.service.js';

export interface OboTokenExchangeResult {
  access_token: string;
  token_type: 'Bearer';
  expires_in: number;
  scope: string;
}

const OBO_TTL_SECONDS = 300;

@Injectable()
export class OboTokenExchangeService {
  constructor(
    @InjectRepository(AIAgentEntity) private readonly agents: Repository<AIAgentEntity>,
    private readonly jwtSigner: JWTSigner,
    private readonly agentAuthenticator: AgentAuthenticator,
  ) {}

  async exchange(input: unknown): Promise<OboTokenExchangeResult> {
    const request = this.parseRequest(input);
    const agent = request.actorToken
      ? await this.agentAuthenticator.fromActorToken(request.actorToken)
      : await this.agentAuthenticator.fromCredentials(request.clientId!, request.clientSecret!);

    const subject = await this.verifySubjectToken(request.subjectToken);
    if (subject.act || agent.ownerId !== subject.sub) {
      throw new UnauthorizedException('subject token is not valid for this agent');
    }

    const allowed = new Set<string>(DELEGABLE_SCOPES);
    const subjectScopes = new Set((subject.scope ?? '').split(/\s+/).filter(Boolean));
    const requestedScopes = request.scope
      ? [...new Set(request.scope.split(/\s+/).filter(Boolean))]
      : agent.grantedScopes.filter((scope) => subjectScopes.has(scope));

    if (
      requestedScopes.length === 0 ||
      requestedScopes.some(
        (scope) =>
          !allowed.has(scope) || !subjectScopes.has(scope) || !agent.grantedScopes.includes(scope),
      )
    ) {
      throw new UnauthorizedException('requested scopes are not delegated');
    }

    const scopes = requestedScopes as DelegableScope[];
    const token = await this.jwtSigner.signObo(
      subject.sub,
      agent.id,
      request.audience === config.audience.TAROT
        ? [config.audience.TAROT, config.audience.AI]
        : [request.audience],
      scopes,
    );

    return {
      access_token: token,
      token_type: 'Bearer',
      expires_in: OBO_TTL_SECONDS,
      scope: scopes.join(' '),
    };
  }

  private parseRequest(input: unknown): {
    actorToken?: string;
    clientId?: string;
    clientSecret?: string;
    subjectToken: string;
    audience: string;
    scope?: string;
  } {
    if (typeof input !== 'object' || input === null) {
      throw new BadRequestException('invalid token exchange request');
    }
    const body = input as Record<string, unknown>;
    if (
      body.grant_type !== OBO_TOKEN_EXCHANGE_GRANT ||
      body.subject_token_type !== OBO_SUBJECT_TOKEN_TYPE ||
      ![
        config.audience.TAROT,
        config.audience.AI,
        config.audience.HISTORY,
        config.audience.MCP,
      ].includes(body.audience as string) ||
      typeof body.subject_token !== 'string' ||
      (body.scope !== undefined && typeof body.scope !== 'string')
    ) {
      throw new BadRequestException('invalid token exchange request');
    }
    const actorToken = this.readActor(body);
    if (
      !actorToken &&
      (typeof body.client_id !== 'string' || typeof body.client_secret !== 'string')
    ) {
      throw new BadRequestException('an actor_token is required');
    }
    return {
      actorToken,
      clientId: typeof body.client_id === 'string' ? body.client_id : undefined,
      clientSecret: typeof body.client_secret === 'string' ? body.client_secret : undefined,
      subjectToken: body.subject_token,
      audience: body.audience as string,
      scope: body.scope,
    };
  }

  /** RFC 8693: the actor token and its type travel together. client_id and client_secret remain a deprecated way in. */
  private readActor(body: Record<string, unknown>): string | undefined {
    if (body.actor_token === undefined && body.actor_token_type === undefined) return undefined;
    if (typeof body.actor_token !== 'string' || body.actor_token_type !== OBO_ACTOR_TOKEN_TYPE) {
      throw new BadRequestException('invalid actor_token');
    }
    return body.actor_token;
  }

  private async verifySubjectToken(
    token: string,
  ): Promise<{ sub: string; scope?: string; act?: unknown }> {
    try {
      const key = await getUserSigningKey();
      const { payload } = await jwtVerify(token, createPublicKey(key.privateKey), {
        algorithms: ['RS256'],
        issuer: config.issuer,
        audience: config.audience.API,
        clockTolerance: 30,
      });
      if (typeof payload.sub !== 'string' || !payload.sub) {
        throw new UnauthorizedException('invalid subject token');
      }
      return {
        sub: payload.sub,
        scope: typeof payload.scope === 'string' ? payload.scope : undefined,
        act: payload.act,
      };
    } catch {
      throw new UnauthorizedException('invalid subject token');
    }
  }
}
