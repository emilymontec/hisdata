import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

/**
 * Orígenes permitidos para CORS. Se combinan CORS_ORIGIN (lista separada por comas) con
 * APP_PUBLIC_URL (la URL pública del frontend, que también se usa para los enlaces de los
 * correos). Si no hay ninguno definido, se usan los orígenes locales típicos para no dejar
 * al frontend bloqueado en desarrollo. Un valor vacío ("") en CORS_ORIGIN no debe impedir
 * que el navegador acceda a la API.
 */
function normalizeOrigin(origin: string): string {
  // El encabezado Origin nunca lleva barra final; si la variable de entorno la incluye,
  // la comparación fallaría y el navegador quedaría bloqueado.
  return origin.trim().replace(/\/+$/, '');
}

function resolveCorsOrigins(): string[] {
  const configured = (process.env.CORS_ORIGIN ?? '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  const appPublicUrl = process.env.APP_PUBLIC_URL ? normalizeOrigin(process.env.APP_PUBLIC_URL) : '';
  if (appPublicUrl && !configured.includes(appPublicUrl)) {
    configured.push(appPublicUrl);
  }

  return configured.length > 0
    ? configured
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  const allowedOrigins = resolveCorsOrigins();
  app.enableCors({
    origin: (origin, callback) => {
      // Sin cabecera Origin (curl, health checks, llamadas servidor a servidor) → permitir.
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // En desarrollo se permite cualquier origen (incluye 127.0.0.1 y la URL de red de Vite)
      // para que el navegador nunca quede bloqueado por una URL distinta a la configurada.
      if (process.env.NODE_ENV !== 'production') return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  });

  // Validación estricta en servidor: rechaza propiedades no declaradas en los DTO
  // y transforma tipos automáticamente (regla de seguridad: nunca confiar solo en el frontend).
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // La raíz ("/") queda fuera del prefijo para responder con información básica de la API
  // (ver AppController) en lugar de devolver 404.
  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: '/', method: RequestMethod.GET }],
  });

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('HISDATA API')
      .setDescription('Sistema de información hospitalario — documentación técnica de la API')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = Number(process.env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  await app.listen(port, '0.0.0.0');
  // eslint-disable-next-line no-console
  console.log(`HISDATA API escuchando en el puerto ${port}`);
}

bootstrap();
