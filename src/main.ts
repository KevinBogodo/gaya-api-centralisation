import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { I18nValidationExceptionFilter, I18nValidationPipe } from 'nestjs-i18n';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.useGlobalPipes(
    new I18nValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(
    new I18nValidationExceptionFilter({
      detailedErrors: false,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle(configService.get('SWAGGER_TITLE', 'GAYA API Platform'))
    .setDescription(configService.get('SWAGGER_DESCRIPTION', 'Plateforme de centralisation d\'API'))
    .setVersion(configService.get('SWAGGER_VERSION', '1.0'))
    .addBearerAuth()
    .addTag('auth', 'Authentication')
    .addTag('users', 'Users management')
    .addTag('apis', 'API management')
    .addTag('roles', 'Roles management')
    .addTag('permissions', 'Permissions management')
    .addTag('categories', 'Categories management')
    .addTag('collections', 'Collections management')
    .addTag('notifications', 'Notifications')
    .addTag('activity', 'Activity logs')
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(configService.get('SWAGGER_PATH', 'api-docs'), app, document);

  const port = configService.get('PORT', 3000);
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/${configService.get('SWAGGER_PATH', 'api-docs')}`);
}
bootstrap();