import { createPrivateKey, createPublicKey, type KeyObject } from 'node:crypto';
import { calculateJwkThumbprint, exportJWK, type JWK } from 'jose';
import { config, type JwtAlg } from '../../shared/common/env/config.js';

export interface SigningKey<A extends JwtAlg = JwtAlg> {
  kid: string;
  alg: A;
  privateKey: KeyObject;
  publicJwk: JWK;
}

const build = async <A extends JwtAlg>(pem: string, alg: A): Promise<SigningKey<A>> => {
  const privateKey = createPrivateKey(pem);
  const jwk = await exportJWK(createPublicKey(privateKey));
  if ('d' in jwk) {
    throw new Error('public JWK must not contain private key material');
  }
  const kid = await calculateJwkThumbprint(jwk);
  return { kid, alg, privateKey, publicJwk: { ...jwk, kid, alg, use: 'sig' } };
};

let user: Promise<SigningKey<'RS256'>> | undefined;
let obo: Promise<SigningKey<'ES256'>> | undefined;

export const getUserSigningKey = () => (user ??= build(config.jwtUserPrivateKey, 'RS256'));
export const getOboSigningKey = () => (obo ??= build(config.jwtOboPrivateKey, 'ES256'));

export const getPublicJwks = async (): Promise<{ keys: JWK[] }> => {
  const [userKey, oboKey] = await Promise.all([getUserSigningKey(), getOboSigningKey()]);
  return { keys: [userKey.publicJwk, oboKey.publicJwk] };
};
