import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'node:crypto';
import { IsNull, MoreThan, Repository } from 'typeorm';
import { UserEntity } from './domain/user.entity.js';
import { SessionEntity } from '../sessions/domain/session.entity.js';
import { JWTSigner } from '../identity/services/jwt-signer.js';
import { DEFAULT_USER_SCOPES } from '../identity/constants.js';
import { config } from '../shared/common/env/config.js';

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: 'Bearer';
  expires_in: number;
  refresh_expires_in: number;
  scope: string;
}

@Injectable()
export class IdentityCredentialsService {
  constructor(
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(SessionEntity) private readonly sessions: Repository<SessionEntity>,
    private readonly jwtSigner: JWTSigner,
  ) {}

  async register(input: unknown): Promise<{ id: string; email: string }> {
    const { email, password } = this.credentials(input);
    if (password.length < 12 || password.length > 256) {
      throw new UnprocessableEntityException('password must contain 12-256 characters');
    }
    if (await this.users.findOne({ where: { email } })) {
      throw new ConflictException('account already exists');
    }
    const user = await this.users.save(
      this.users.create({ email, passwordHash: await argon2.hash(password) }),
    );
    return { id: user.id, email: user.email };
  }

  async login(input: unknown): Promise<TokenPair> {
    const { email, password } = this.credentials(input);
    const user = await this.users.findOne({ where: { email } });
    let valid = false;
    if (user) {
      try {
        valid = await argon2.verify(user.passwordHash, password);
      } catch {
        valid = false;
      }
    }
    if (!user || !valid) throw new UnauthorizedException('invalid credentials');
    return this.issue(user.id);
  }

  async refresh(input: unknown): Promise<TokenPair> {
    const refreshToken = this.readRefreshToken(input);
    const tokenHash = this.hash(refreshToken);
    const session = await this.sessions.findOne({ where: { tokenHash } });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('invalid refresh token');
    }
    const revoked = await this.sessions.update(
      { id: session.id, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
      { revokedAt: new Date() },
    );
    if (revoked.affected !== 1) throw new UnauthorizedException('invalid refresh token');
    return this.issue(session.userId, session.id);
  }

  async revoke(input: unknown): Promise<void> {
    let refreshToken: string;
    try {
      refreshToken = this.readRefreshToken(input);
    } catch {
      return;
    }
    const session = await this.sessions.findOne({ where: { tokenHash: this.hash(refreshToken) } });
    if (session && !session.revokedAt) {
      session.revokedAt = new Date();
      await this.sessions.save(session);
    }
  }

  async account(userId: string): Promise<{ id: string; email: string }> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('account not found');
    return { id: user.id, email: user.email };
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.users.delete(userId);
  }

  private async issue(userId: string, previousId: string | null = null): Promise<TokenPair> {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresIn = config.refreshTokenTtl;
    await this.sessions.save(
      this.sessions.create({
        userId,
        tokenHash: this.hash(refreshToken),
        previousId,
        revokedAt: null,
        expiresAt: new Date(Date.now() + expiresIn * 1_000),
      }),
    );
    return {
      access_token: await this.jwtSigner.signUser(userId),
      refresh_token: refreshToken,
      token_type: 'Bearer',
      expires_in: config.accessTokenTtl,
      refresh_expires_in: expiresIn,
      scope: DEFAULT_USER_SCOPES.join(' '),
    };
  }

  private credentials(input: unknown): { email: string; password: string } {
    if (typeof input !== 'object' || input === null) {
      throw new UnprocessableEntityException('email and password are required');
    }
    const body = input as Record<string, unknown>;
    if (
      typeof body.email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) ||
      typeof body.password !== 'string' ||
      body.password.length === 0
    ) {
      throw new UnprocessableEntityException('email and password are required');
    }
    return { email: body.email.trim().toLowerCase(), password: body.password };
  }

  private readRefreshToken(input: unknown): string {
    if (typeof input !== 'object' || input === null) {
      throw new UnauthorizedException('refresh token is required');
    }
    const value = (input as Record<string, unknown>).refresh_token;
    if (typeof value !== 'string' || value.length < 32 || value.length > 512) {
      throw new UnauthorizedException('refresh token is required');
    }
    return value;
  }

  private hash(value: string): string {
    return createHash('sha256').update(value).digest('hex');
  }
}
