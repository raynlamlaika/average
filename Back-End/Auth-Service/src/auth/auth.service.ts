import { Injectable } from '@nestjs/common';

@Injectable()
export class AuthService {
    register(): string {
        return 'Register endpoint'; 
    }
    
    login(): string {
        return 'Login endpoint'; 
    }

    loginGithub(): string {
        return 'Login with GitHub endpoint'; 
    }

    refreshToken(): string {
        return 'Refresh token endpoint'; 
    }

    resetPassword(): string {
        return 'Reset password endpoint'; 
    }

    profile(): string {
        return 'Profile endpoint'; 
    }

    logout(): string {
        return 'Logout endpoint'; 
    }
}
