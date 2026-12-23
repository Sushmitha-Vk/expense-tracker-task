import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // --- Global validation (DTOs are validated automatically) ---
  // whitelist: strips properties not in the DTO
  // forbidNonWhitelisted: rejects requests that send unknown properties
  // transform: turns plain payloads into DTO class instances + coerces types
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // --- CORS so the Angular app (http://localhost:4200) can call this API ---
  app.enableCors({
    origin: ['http://localhost:4200'],
  });

  // --- Swagger / OpenAPI docs at http://localhost:3000/api ---
  const config = new DocumentBuilder()
    .setTitle('Personal Expense Tracker API')
    .setDescription('Starter API — implement the endpoints described in the task brief.')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API running on http://localhost:${port}  (Swagger at /api)`);
}
bootstrap();
