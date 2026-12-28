import { Controller, Get, Post } from '@nestjs/common';

@Controller('auth')
export class AuthController {
    @Get('login')
    login(): string {
        return 'Login endpoint';
    }

    @Post('login-github')
    loginGithub(): string {
        return 'Login with GitHub endpoint';
    }

    @Post('register')
    register(): string {
        return 'Register endpoint';
    }


    @Post('refresh-token')
    refreshToken(): string {
        return 'Refresh token endpoint';
    }

    @Post('reset-password')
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
