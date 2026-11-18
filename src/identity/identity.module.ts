import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentityConfig, identityConfig } from './identity.config';
import { UserEntity } from '../users/domain/user.entity';
import { SessionEntity } from '../sessions/domain/session.entity';
import { AIAgentEntity } from '../agents/domain/ai-agent.entity';
import { CorrelationModule } from '../shared/common/correlation/correlation.module';
import { DiscoveryModule } from '@nestjs/core';
import { AUTH_GUARDS, AuthModule } from '@cosmic-arcana/sdk';
import { createLocalJWKSet } from 'jose';
import { config } from '../shared/common/env/config';
import { getPublicJwks } from '../infrastructure/cryptography/signing-key';
import { JwksController } from './jwks/jwks.controller';
import { OAuthController } from './oauth/oauth.controller';
import { AgentsController } from '../agents/agents.controller';
import { AccountController } from '../users/account.controller';
import { OpenIdConfigurationController } from './openid/openid-configuration.controller';
import { OAuthEndpointRegistry } from './oauth/services/oauth-endpoint.registry';
import { ObservabilityModule } from '../shared/common/observability/observability.module';

@Module({
  controllers: [
    JwksController,
    OpenIdConfigurationController,
    OAuthController,
    AgentsController,
    AccountController,
  ],
  providers: [OAuthEndpointRegistry, ...AUTH_GUARDS],
  imports: [
    DiscoveryModule,
    CorrelationModule,
    ObservabilityModule,
    ConfigModule.forRoot({ isGlobal: true, load: [identityConfig] }),
    // Must stay after ConfigModule.forRoot: it loads .env, which `config` reads while this array is evaluated.
    AuthModule.forRoot({
      issuer: config.issuer,
      audiences: [config.audience.IDENTITY],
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
        migrations: ['dist/migrations/*.js'],
      }),
    }),
    TypeOrmModule.forFeature([UserEntity, SessionEntity, AIAgentEntity]),
  ],
})
export class IdentityModule { }
