import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { AppConfig } from './config/app-config';
import { APP_CONFIG } from './config/config.module';
import { GlobalExceptionFilter } from './shared/presentation/filters/exception.filter';
import { createValidationPipe } from './shared/presentation/pipes/validation.pipe';

/** Shared by `main.ts` and the e2e tests. */
export function configureApp(app: INestApplication): void {
  app.enableCors({ origin: app.get<AppConfig>(APP_CONFIG).webOrigin });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new GlobalExceptionFilter());

  const document = SwaggerModule.createDocument(
    app,
    new DocumentBuilder().setTitle('Nocio API').setVersion('1.0').build(),
  );
  SwaggerModule.setup('docs', app, document, { jsonDocumentUrl: 'docs-json' });
}
