import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import {
    loginSchema,
    refreshTokenSchema,
    registerSchema,
    type RefreshTokenInput,
    type LoginInput,
    type RegisterInput,
} from '../validation/schemas';
import { AuthService } from './auth.service';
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
    profile(): string {
        return 'Profile endpoint';
    }

    @Post('logout')
    logout(): string {
        return 'Logout endpoint';
    }
}
