import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHash,
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import * as bcrypt from 'bcryptjs';
import { promisify } from 'node:util';
import { PrismaService } from '../prisma/prisma.service';
import type { LoginInput, RegisterInput } from '../validation/schemas';

const scrypt = promisify(scryptCallback);
const BCRYPT_COST = 12;
const ACCESS_TOKEN_TTL_SECONDS = 10 * 60;
const REFRESH_TOKEN_TTL_DAYS = 7;

export type AuthUser = {
  id: string;
  email: string | null;
  displayName: string | null;
  role: string;
};

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: RegisterInput) {
    const email = input.email.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
    const refreshToken = this.createRefreshToken();
    const { user, sessionId } = await this.prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          email,
          displayName: input.name,
          role: 'USER',
          passwordHash,
        },
        select: { id: true, email: true, displayName: true, role: true },
      });
      const session = await transaction.session.create({
        data: {
          userId: createdUser.id,
          refreshTokenHash: this.hashRefreshToken(refreshToken),
          expiresAt: this.refreshExpiry(),
        },
      });
      return { user: createdUser, sessionId: session.id };
    });

    return {
      user,
      ...this.createAccessToken(user, sessionId),
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });
    if (!user?.passwordHash || !(await this.verifyPassword(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    if (user.passwordHash.startsWith('scrypt:')) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: await bcrypt.hash(input.password, BCRYPT_COST) },
      });
    }

    const refreshToken = this.createRefreshToken();
    const publicUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: this.hashRefreshToken(refreshToken),
        expiresAt: this.refreshExpiry(),
      },
    });

    return {
      user: publicUser,
      ...this.createAccessToken(publicUser, session.id),
      refreshToken,
    };
  }

  async refreshToken(refreshToken: string) {
    const oldHash = this.hashRefreshToken(refreshToken);
    const session = await this.prisma.session.findUnique({
      where: { refreshTokenHash: oldHash },
      include: {
        user: { select: { id: true, email: true, displayName: true, role: true } },
      },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      throw new UnauthorizedException('Refresh token is invalid or expired');
    }

    const nextRefreshToken = this.createRefreshToken();
    const rotation = await this.prisma.session.updateMany({
      where: { id: session.id, refreshTokenHash: oldHash, revokedAt: null },
      data: {
        refreshTokenHash: this.hashRefreshToken(nextRefreshToken),
        expiresAt: this.refreshExpiry(),
      },
    });
    if (rotation.count !== 1) {
      throw new UnauthorizedException('Refresh token has already been used');
    }

    return {
      user: session.user,
      ...this.createAccessToken(session.user, session.id),
      refreshToken: nextRefreshToken,
    };
  }

  async authenticateAccessToken(token: string): Promise<AuthUser> {
    const parts = token.split('.');
    if (parts.length !== 3) throw new UnauthorizedException('Access token is invalid');

    try {
      const [encodedHeader, encodedPayload, encodedSignature] = parts;
      const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
      const claims = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
      if (header.alg !== 'HS256' || typeof claims.sub !== 'string' || typeof claims.sid !== 'string') {
        throw new UnauthorizedException('Access token is invalid');
      }

      const expectedSignature = createHmac('sha256', this.jwtSecret())
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest();
      const actualSignature = Buffer.from(encodedSignature, 'base64url');
      if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) {
        throw new UnauthorizedException('Access token is invalid');
      }
      if (typeof claims.exp !== 'number' || claims.exp <= Math.floor(Date.now() / 1000)) {
        throw new UnauthorizedException('Access token has expired');
      }

      const session = await this.prisma.session.findFirst({
        where: {
          id: claims.sid,
          userId: claims.sub,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        include: {
          user: { select: { id: true, email: true, displayName: true, role: true } },
        },
      });
      if (!session) throw new UnauthorizedException('Session is invalid or expired');
      return session.user;
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Access token is invalid');
    }
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: {
        userId,
        refreshTokenHash: this.hashRefreshToken(refreshToken),
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }

  private createAccessToken(user: AuthUser, sessionId: string) {
    const now = Math.floor(Date.now() / 1000);
    const payload = this.base64Url(JSON.stringify({
      sub: user.id,
      sid: sessionId,
      email: user.email,
      role: user.role,
      iat: now,
      exp: now + ACCESS_TOKEN_TTL_SECONDS,
    }));
    const unsignedToken = `${this.base64Url('{"alg":"HS256","typ":"JWT"}')}.${payload}`;
    const signature = createHmac('sha256', this.jwtSecret())
      .update(unsignedToken)
      .digest('base64url');

    return {
      accessToken: `${unsignedToken}.${signature}`,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    };
  }

  private createRefreshToken(): string {
    return randomBytes(48).toString('base64url');
  }

  private async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    if (storedHash.startsWith('$2')) {
      try {
        return await bcrypt.compare(password, storedHash);
      } catch {
        return false;
      }
    }

    // Existing accounts were stored with scrypt; upgrade them to bcrypt on login.
    const [scheme, salt, storedKey] = storedHash.split(':');
    if (scheme !== 'scrypt' || !salt || !storedKey) return false;
    const expectedKey = Buffer.from(storedKey, 'hex');
    if (expectedKey.length !== 64) return false;
    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;
    return timingSafeEqual(expectedKey, actualKey);
  }

  private hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  }

  private jwtSecret(): string {
    if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
    if (process.env.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET must be set in production');
    }
    return 'local-development-secret-change-me';
  }

  private base64Url(value: string): string {
    return Buffer.from(value).toString('base64url');
  }
}
