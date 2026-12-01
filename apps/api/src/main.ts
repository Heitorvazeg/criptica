import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configurarApp } from './configurar-app';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  configurarApp(app);

  const docs = new DocumentBuilder()
    .setTitle('CRÍPTICA API')
    .setDescription('Pista do dia, partidas, dicas e estatísticas')
    .setVersion('0.1')
    .addApiKey({ type: 'apiKey', name: 'X-Player-Id', in: 'header' }, 'player')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, docs));

  app.enableShutdownHooks();
  await app.listen(Number(process.env.API_PORT ?? 4000));
}
void bootstrap();
