import { Injectable } from "@nestjs/common";
import { DelegableScope, signOboToken } from "@cosmic-arcana/sdk";
import { DEFAULT_USER_SCOPES } from "src/identity/constants";
import { config } from "src/shared/common/env/config";
import { SignJWT } from "jose";
import { randomUUID } from "node:crypto";
import { getOboSigningKey, getUserSigningKey } from "../../infrastructure/cryptography/signing-key";

interface TokenClaims {
  sub: string;
  aud: string | string[];
  ttlSec: number;
  payload: Record<string, unknown>;
}

@Injectable()
export class JWTSigner {

    signUser(userId: string, now = new Date()): Promise<string> {
        return this.sign(this.userClaims(userId), now);
    }

    signAgent(agentId: string, now = new Date()): Promise<string> {
        return this.sign(this.agentClaims(agentId), now);
    }

    async signObo(
        userId: string,
        agentId: string,
        audiences: string[],
        granted: readonly DelegableScope[],
        now = new Date(),
    ): Promise<string> {
        return signOboToken({
            key: await getOboSigningKey(),
            issuer: config.issuer,
            userId,
            agentId,
            audiences,
            scopes: granted,
            now,
        });
    }

    private async sign(
        claims: TokenClaims,
        now: Date
    ): Promise<string> {
        const key = await getUserSigningKey();
        const iat = Math.floor(now.getTime() / 1000);

        return new SignJWT({ ...claims.payload })
        .setProtectedHeader({ alg: key.alg, kid: key.kid, typ: 'at+jwt' })
        .setIssuer(config.issuer)
        .setSubject(claims.sub)
        .setAudience(claims.aud)
        .setIssuedAt(iat)
        .setNotBefore(iat)
        .setExpirationTime(iat + claims.ttlSec)
        .setJti(randomUUID())
        .sign(key.privateKey);
    }

    private userClaims(userId: string): TokenClaims {
        return {
            aud: [
                config.audience.API,
                config.audience.TAROT,
                config.audience.AI,
                config.audience.HISTORY,
            ],
            sub: userId,
            ttlSec: config.accessTokenTtl,
            payload: {
                scope: DEFAULT_USER_SCOPES.join(' ')
            }
        }
    }

    private agentClaims(agentId: string): TokenClaims{
        return {
            sub: agentId,
            ttlSec: 15,
            aud: config.audience.IDENTITY,
            payload: {
                client_id: agentId,
            }
        }
    }
}
