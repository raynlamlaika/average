import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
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
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}
    @Post('login')
    @Public()
    login(@Body({ schema: loginSchema }) input: LoginInput) {
        return this.authService.login(input);
    }

    @Post('login-github')
    @Public()
    loginGithub(): string
    {
        return 'GitHub login successful  -- it will be handled later--';
    }

    @Post('register')
    @Public()
    register(@Body({ schema: registerSchema }) input: RegisterInput) {
        return this.authService.register(input);
    }


    @Post('refresh-token')
    @Public()
    refreshToken(@Body({ schema: refreshTokenSchema }) input: RefreshTokenInput) {
        return this.authService.refreshToken(input.refreshToken);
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
    logout(
        @Req() request: AuthenticatedRequest,
        @Body({ schema: logoutSchema }) input: LogoutInput,
    ) {
        return this.authService.logout(request.user!.id, input.refreshToken);
    }
}
