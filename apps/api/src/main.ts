import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { logger } from './common/logger/winston.config';
import { lerSegredo } from './core/config/segredos';
import { configurarApp } from './core/configurar-app';
import { configurarSwagger } from './core/swagger';

async function bootstrap() {
  // Em produção, a chave do admin também precisa ser forte (o JWT_SECRET é conferido no AuthModule)
  if (process.env.NODE_ENV === 'production') lerSegredo('ADMIN_API_KEY', process.env.ADMIN_API_KEY);
  const app = await NestFactory.create(AppModule);
  configurarApp(app);
  configurarSwagger(app);
  app.enableShutdownHooks();
  const porta = Number(process.env.API_PORT ?? 4000);
  await app.listen(porta, '0.0.0.0');
  logger.info('api_no_ar', { porta, ambiente: process.env.NODE_ENV ?? 'development' });
}
void bootstrap();
