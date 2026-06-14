/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as express from 'express';

import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
  });

  // Configure body parser for larger file uploads
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.use('/stripe/webhook', express.raw({ type: '*/*' }), (req, res, next) => {
    console.log("Raw body",req.body);
    
    req.rawBody = req.body;
    next();
  });

  // Configure CORS for all routes
  app.enableCors({
    origin: ['http://localhost:5173','http://localhost:8080','https://bounce-relief-insights.vercel.app', process.env.FRONTEND_BASE_URL, 'https://chatbot-frontend-l2iwq5rue-dacoid-dds-projects.vercel.app','https://chatbot-frontend-i8ao.vercel.app','https://dacoidchat.com','https://dashboard.dacoidchat.com','https://beta.dacoidchat.com'],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true
  });
  
  // Set global prefix for all routes except webhook
  app.setGlobalPrefix('api', {
    exclude: ['/stripe/webhook'],
  });
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  Logger.log(`Application is running on: http://localhost:${port}/api`);
  Logger.log(`Webhook endpoint is available at: http://localhost:${port}/stripe/webhook`);
}

bootstrap();
