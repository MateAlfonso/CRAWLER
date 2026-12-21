import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { MongoExceptionFilter } from './common/mongo-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(
    new MongoExceptionFilter(app.get(HttpAdapterHost).httpAdapter),
  );

  // El navegador bloquea las llamadas del front (otro puerto = otro origen)
  // salvo que la API lo autorice.
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:3001' });

  const config = new DocumentBuilder()
    .setTitle('Search Service API')
    .setDescription('API de administración de cuentas y sitios a crawlear')
    .setVersion('0.1')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
