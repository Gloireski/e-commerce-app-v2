// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/exception-filters/http- exception.filter';
import { APIResponseInterceptor } from './common/interceptors/api-response-interceptor';
import * as express from 'express';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {  rawBody: true, });

   // Stripe webhook needs the raw body for signature verification —
  // must be registered BEFORE the global JSON body parser below,
  // and only for this specific path.
  // app.use('/payments/webhook', express.raw({ type: 'application/json' }));
  
  app.useGlobalInterceptors(
    new APIResponseInterceptor()
  )
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.enableCors({ origin: 'http://localhost:5173' });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
