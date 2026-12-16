import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentityConfig, identityConfig } from './identity.config.js';
import { UserEntity } from '../users/domain/user.entity.js';
import { SessionEntity } from '../sessions/domain/session.entity.js';
import { AIAgentEntity } from '../agents/domain/ai-agent.entity.js';
import { DiscoveryModule } from '@nestjs/core';
import { AUTH_GUARDS, AuthModule } from '@cosmic-arcana/sdk';
import { createLocalJWKSet } from 'jose';
import { config } from '../shared/common/env/config.js';
import { getPublicJwks } from '../infrastructure/cryptography/signing-key.js';
import { JwksController } from './jwks/jwks.controller.js';
import { OAuthController } from './oauth/oauth.controller.js';
import { AgentsController } from '../agents/agents.controller.js';
import { AccountController } from '../controllers/account.controller.js';
import { OpenIdConfigurationController } from './openid/openid-configuration.controller.js';
import { OAuthEndpointRegistry } from './oauth/services/oauth-endpoint.registry.js';
import { JWTSigner } from './services/jwt-signer.js';
import { OboTokenExchangeService } from './oauth/services/obo-token-exchange.service.js';
import { AgentAuthenticator } from './oauth/services/agent-authenticator.service.js';
import { CreateIdentityTables1790100000000 } from './migrations/1790100000000-create-identity-tables.js';
import { IdentityCredentialsService } from '../users/identity-credentials.service.js';
import { CorrelationModule } from '../shared/common/correlation/correlation.module.js';

@Module({
  controllers: [
    JwksController,
    OpenIdConfigurationController,
    OAuthController,
    AgentsController,
    AccountController,
  ],
  providers: [
    OAuthEndpointRegistry,
    JWTSigner,
    OboTokenExchangeService,
    AgentAuthenticator,
    IdentityCredentialsService,
    ...AUTH_GUARDS,
  ],
  imports: [
    CorrelationModule,
    DiscoveryModule,
    ConfigModule.forRoot({ isGlobal: true, load: [identityConfig] }),
    // Must stay after ConfigModule.forRoot: it loads .env, which `config` reads while this array is evaluated.
    AuthModule.forRoot({
      issuer: config.issuer,
      audiences: [config.audience.API, config.audience.IDENTITY],
      keys: async () => createLocalJWKSet(await getPublicJwks()),
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [identityConfig.KEY],
      useFactory: (cfg: IdentityConfig) => ({
        type: 'postgres',
        url: cfg.databaseUrl,
        autoLoadEntities: true,
        synchronize: false,
        migrationsRun: true,
        migrations: [CreateIdentityTables1790100000000],
      }),
    }),
    TypeOrmModule.forFeature([UserEntity, SessionEntity, AIAgentEntity]),
  ],
})
export class IdentityModule {}
