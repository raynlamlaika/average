import {
    Body,
    Controller,
    Get,
    Post,
    Req,
    Res,
    UnauthorizedException,
    UseGuards,
} from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import type { Request, Response } from 'express';
import {
    loginSchema,
    logoutSchema,
    refreshTokenSchema,
    registerSchema,
    type RefreshTokenInput,
    type LoginInput,
    type LogoutInput,
    type RegisterInput,
} from '../validation/schemas';
import { AuthService } from './auth.service';
import { AccessTokenGuard, type AuthenticatedRequest } from './access-token.guard';

const REFRESH_COOKIE_NAME = 'average_refresh';
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('login')
    @Public()
    async login(
        @Body({ schema: loginSchema }) input: LoginInput,
        @Res({ passthrough: true }) response: Response,
    ) {
        const { refreshToken, ...session } = await this.authService.login(input);
        this.setRefreshCookie(response, refreshToken);
        return session;
    }

    @Post('login-github')
    @Public()
    loginGithub(): string
    {
        return 'GitHub login successful  -- it will be handled later--';
    }

    @Post('register')
    @Public()
    async register(
        @Body({ schema: registerSchema }) input: RegisterInput,
        @Res({ passthrough: true }) response: Response,
    ) {
        const { refreshToken, ...session } = await this.authService.register(input);
        this.setRefreshCookie(response, refreshToken);
        return session;
    }


    @Post('refresh-token')
    @Public()
    async refreshToken(
        @Req() request: Request,
        @Body({ schema: refreshTokenSchema }) input: RefreshTokenInput,
        @Res({ passthrough: true }) response: Response,
    ) {
        const refreshToken = this.readRefreshCookie(request) ?? input?.refreshToken;
        if (!refreshToken) throw new UnauthorizedException('Refresh cookie is missing');
        const { refreshToken: nextRefreshToken, ...session } = await this.authService.refreshToken(refreshToken);
        this.setRefreshCookie(response, nextRefreshToken);
        return session;
    }

    @Post('reset-password')
    @Public()
    resetPassword(): string {
        return 'Reset password endpoint';
    }

    @Get('profile')
    @Public()
    @UseGuards(AccessTokenGuard)
    profile(@Req() request: AuthenticatedRequest) {
        return request.user;
    }

    @Post('logout')
    @Public()
    @UseGuards(AccessTokenGuard)
    async logout(
        @Req() request: AuthenticatedRequest,
        @Body({ schema: logoutSchema }) input: LogoutInput,
        @Res({ passthrough: true }) response: Response,
    ) {
        const refreshToken = this.readRefreshCookie(request) ?? input?.refreshToken;
        if (refreshToken) await this.authService.logout(request.user!.id, refreshToken);
        this.clearRefreshCookie(response);
        return { success: true };
    }

    private setRefreshCookie(response: Response, refreshToken: string) {
        response.cookie(REFRESH_COOKIE_NAME, refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
            maxAge: REFRESH_COOKIE_MAX_AGE_MS,
        });
    }

    private clearRefreshCookie(response: Response) {
        response.clearCookie(REFRESH_COOKIE_NAME, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/auth',
        });
    }

    private readRefreshCookie(request: Request): string | undefined {
        const cookie = request.headers.cookie
          ?.split(';')
          .map((part) => part.trim())
          .find((part) => part.startsWith(`${REFRESH_COOKIE_NAME}=`));
        if (!cookie) return undefined;
        try {
            return decodeURIComponent(cookie.slice(REFRESH_COOKIE_NAME.length + 1));
        } catch {
            return undefined;
        }
    }
}
