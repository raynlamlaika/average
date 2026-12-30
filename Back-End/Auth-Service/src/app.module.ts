import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthenticationModule, github } from '@nestjs/authentication';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    AuthModule,
    PrismaModule,

    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...(config.get<string>('APP_URL') &&
        config.get<string>('GITHUB_CLIENT_ID') &&
        config.get<string>('GITHUB_CLIENT_SECRET')
          ? {
              oidc: {
                callbackUrl: `${config.getOrThrow<string>('APP_URL')}/auth/oidc/:provider/callback`,
                providers: {
                  github: github({
                    clientId: config.getOrThrow<string>('GITHUB_CLIENT_ID'),
                    clientSecret: config.getOrThrow<string>('GITHUB_CLIENT_SECRET'),
                  }),
                },
              },
            }
          : {}),
      }),
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
