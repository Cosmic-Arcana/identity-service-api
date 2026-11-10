import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import identityConfig, { IdentityConfig } from './identity.config';
import { UserEntity } from './entities/user.entity';
import { SessionEntity } from './entities/session.entity';
import { AIAgentEntity } from './entities/ai-agent-entity';
import { CorrelationModule } from './common/correlation/correlation.module';
import { ObservabilityModule } from './common/observability/observability.module';

@Module({
  imports: [
    CorrelationModule,
    ObservabilityModule,
    ConfigModule.forRoot({ isGlobal: true, load: [identityConfig] }),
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
