import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentityConfig, identityConfig } from './identity.config';
import { UserEntity } from './entities/user.entity';
import { SessionEntity } from './entities/session.entity';
import { AIAgentEntity } from './entities/ai-agent-entity';
import { CorrelationModule } from './common/correlation/correlation.module';
import { DiscoveryModule } from '@nestjs/core';
import { AuthModule } from '@cosmic-arcana/sdk';
import { createLocalJWKSet } from 'jose';
import { config } from './common/env/config';
import { getPublicJwks } from './adapters/signing-key';
import { JwksController } from './controllers/jwks.controller';
import { OpenIdConfigurationController } from './controllers/openid-configuration.controller';
import { OAuthEndpointRegistry } from './services/oauth-endpoint.registry';
import { ObservabilityModule } from './common/observability/observability.module';

@Module({
  controllers: [JwksController, OpenIdConfigurationController],
  providers: [OAuthEndpointRegistry],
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
