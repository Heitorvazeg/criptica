import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/** Documentação automática em /docs. */
export function configurarSwagger(app: INestApplication) {
  const docs = new DocumentBuilder()
    .setTitle('CRÍPTICA API')
    .setDescription('Charada do dia, partidas, dicas e estatísticas')
    .setVersion('0.1')
    .addApiKey({ type: 'apiKey', name: 'X-Player-Id', in: 'header' }, 'player')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'jwt')
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, docs));
}
