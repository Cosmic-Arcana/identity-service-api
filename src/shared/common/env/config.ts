import { z } from 'zod';

const url = z.url();

export type JwtAlg = 'RS256' | 'ES256';

const envSchema = z
  .object({
    ISSUER_URL: url,
    JWKS_URI: url,
    JWT_USER_PRIVATE_KEY: z.string().min(1),
    JWT_OBO_PRIVATE_KEY: z.string().min(1),
    AUDIENCE_IDENTITY: url,
    AUDIENCE_API: url,
    AUDIENCE_TAROT: url,
    AUDIENCE_AI: url,
    AUDIENCE_HISTORY: url,
    AUDIENCE_MCP: url,
    ACCESS_TOKEN_TTL: z.coerce.number().int().positive().default(900),
    OBO_TOKEN_TTL: z.coerce.number().int().positive().default(300),
    REFRESH_TOKEN_TTL: z.coerce.number().int().positive().default(1209600),
  })
  .transform((env) => ({
    issuer: env.ISSUER_URL.replace(/\/$/, ''),
    jwksUri: env.JWKS_URI,
    accessTokenTtl: env.ACCESS_TOKEN_TTL,
    oboTokenTtl: env.OBO_TOKEN_TTL,
    refreshTokenTtl: env.REFRESH_TOKEN_TTL,
    jwtUserPrivateKey: env.JWT_USER_PRIVATE_KEY.replace(/\\n/g, '\n'),
    jwtOboPrivateKey: env.JWT_OBO_PRIVATE_KEY.replace(/\\n/g, '\n'),
    audience: {
      IDENTITY: env.AUDIENCE_IDENTITY,
      API: env.AUDIENCE_API,
      TAROT: env.AUDIENCE_TAROT,
      AI: env.AUDIENCE_AI,
      HISTORY: env.AUDIENCE_HISTORY,
      MCP: env.AUDIENCE_MCP,
    },
  }));

export type Config = z.infer<typeof envSchema>;

// Parsed on first access, not on import: .env is loaded by ConfigModule after imports are evaluated.
let parsed: Config | undefined;
const load = (): Config => (parsed ??= envSchema.parse(process.env));

export const config = {
  get issuer(): Config['issuer'] {
    return load().issuer;
  },
  get jwksUri(): Config['jwksUri'] {
    return load().jwksUri;
  },
  get accessTokenTtl(): Config['accessTokenTtl'] {
    return load().accessTokenTtl;
  },
  get oboTokenTtl(): Config['oboTokenTtl'] {
    return load().oboTokenTtl;
  },
  get refreshTokenTtl(): Config['refreshTokenTtl'] {
    return load().refreshTokenTtl;
  },
  get jwtUserPrivateKey(): Config['jwtUserPrivateKey'] {
    return load().jwtUserPrivateKey;
  },
  get jwtOboPrivateKey(): Config['jwtOboPrivateKey'] {
    return load().jwtOboPrivateKey;
  },
  get audience(): Config['audience'] {
    return load().audience;
  },
};
