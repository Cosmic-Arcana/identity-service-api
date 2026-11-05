import { registerAs, ConfigType } from '@nestjs/config';

export const identityConfig = registerAs('identity', () => ({
  databaseUrl: process.env.DATABASE_URL!,
  issuer: process.env.ISSUER_URL!,
  accessTokenTtl: Number(process.env.ACCESS_TOKEN_TTL ?? 900),
  oboTokenTtl: Number(process.env.OBO_TOKEN_TTL ?? 300),
  refreshTokenTtl: Number(process.env.REFRESH_TOKEN_TTL ?? 1209600),
}));

export type IdentityConfig = ConfigType<typeof identityConfig>;
export default identityConfig;