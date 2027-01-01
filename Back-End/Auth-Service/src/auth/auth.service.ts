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
import { promisify } from 'node:util';
import { PrismaService } from '../prisma/prisma.service';
import type { LoginInput, RegisterInput } from '../validation/schemas';

const scrypt = promisify(scryptCallback);
const ACCESS_TOKEN_TTL_SECONDS = 60 * 60;
const REFRESH_TOKEN_TTL_DAYS = 30;

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(input: RegisterInput) {
    const email = input.email.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const salt = randomBytes(16).toString('hex');
    const derivedKey = (await scrypt(input.password, salt, 64)) as Buffer;
    const refreshToken = this.createRefreshToken();
    const user = await this.prisma.$transaction(async (transaction) => {
      const createdUser = await transaction.user.create({
        data: {
          email,
          displayName: input.name,
          role: 'USER',
          passwordHash: `scrypt:${salt}:${derivedKey.toString('hex')}`,
        },
        select: { id: true, email: true, displayName: true, role: true },
      });
      await transaction.session.create({
        data: {
          userId: createdUser.id,
          refreshTokenHash: this.hashRefreshToken(refreshToken),
          expiresAt: this.refreshExpiry(),
        },
      });
      return createdUser;
    });

    return {
      user,
      ...this.createAccessToken(user),
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });
    const [scheme, salt, storedKey] = user?.passwordHash?.split(':') ?? [];
    if (!user || scheme !== 'scrypt' || !salt || !storedKey) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const expectedKey = Buffer.from(storedKey, 'hex');
    if (expectedKey.length !== 64) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    const actualKey = (await scrypt(input.password, salt, expectedKey.length)) as Buffer;
    if (!timingSafeEqual(expectedKey, actualKey)) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const refreshToken = this.createRefreshToken();
    const publicUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
    };
    await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: this.hashRefreshToken(refreshToken),
        expiresAt: this.refreshExpiry(),
      },
    });

    return {
      user: publicUser,
      ...this.createAccessToken(publicUser),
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
      ...this.createAccessToken(session.user),
      refreshToken: nextRefreshToken,
    };
  }

  private createAccessToken(user: {
    id: string;
    email: string | null;
    role: string;
  }) {
    const now = Math.floor(Date.now() / 1000);
    const payload = this.base64Url(JSON.stringify({
      sub: user.id,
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
