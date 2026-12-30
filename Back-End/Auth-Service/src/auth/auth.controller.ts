import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { registerSchema, type RegisterInput } from '../validation/schemas';
@Controller('auth')
export class AuthController {
    @Get('login')
    @Public()
    login(): string
    {
        return 'Login endpoint';
    }

    @Post('login-github')
    @Public()
    loginGithub(): string
    {
        return 'GitHub login successful  -- it will be handled later--';
    }

    @Post('register')
    @Public()
    register(@Body({ schema: registerSchema }) _input: RegisterInput): string {
        return 'Register endpoint';
    }


    @Post('refresh-token')
    refreshToken(): string {
        return 'Refresh token endpoint';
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
