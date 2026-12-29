import { Module, type OnApplicationShutdown } from '@nestjs/common';
import { AuthModule, AuthService } from '@thallesp/nestjs-better-auth';
import type { AppConfig } from '@/config/app-config';
import { APP_CONFIG } from '@/config/config.module';
import { MAILER, type Mailer } from '@/shared/application/mailer';
import { type Auth, createAuth } from './infrastructure/auth';
import { UsersController } from './presentation/controllers/users.controller';

@Module({
  imports: [
    AuthModule.forRootAsync({
      inject: [APP_CONFIG, MAILER],
      useFactory: (config: AppConfig, mailer: Mailer) => ({
        auth: createAuth(config, mailer),
        // `configureApp` sets CORS for the whole API.
        disableTrustedOriginsCors: true,
      }),
    }),
  ],
  controllers: [UsersController],
})
export class UserModule implements OnApplicationShutdown {
  constructor(private readonly auth: AuthService<Auth>) {}

  onApplicationShutdown(): Promise<void> {
    return this.auth.instance.options.database.end();
  }
}
