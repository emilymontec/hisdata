import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger, RequestMethod, ValidationPipe } from '@nestjs/common';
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
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  const allowedOrigins = resolveCorsOrigins();
  app.enableCors({
    // La API se autentica con tokens Bearer (no usa cookies), así que CORS no actúa como
    // barrera de seguridad: solo indica al navegador si puede leer la respuesta. Aquí se
    // refleja el origen solicitado en vez de rechazarlo, porque al usar una lista estática
    // un preflight (OPTIONS) de un origen no listado no recibía respuesta y Nest lo resolvía
    // como "404 Cannot OPTIONS ...": el frontend lo interpretaba como "el servidor no responde".
    origin: (origin, callback) => {
      if (origin && !allowedOrigins.includes(origin)) {
        logger.warn(
          `Origen CORS no listado (${origin}). Se permite la petición; revisa ` +
            'CORS_ORIGIN/APP_PUBLIC_URL si no lo esperabas.',
        );
      }
      // true = reflejar el origen solicitado (funciona también para peticiones sin Origin).
      return callback(null, true);
    },
    credentials: true,
  });

  // Guardarraíl de configuración: APP_PUBLIC_URL debe apuntar al FRONTEND (sitio estático),
  // porque con él se construyen los enlaces de los correos (recuperación de contraseña,
  // bienvenida). Si por error apunta a esta misma API, los enlaces abrirán un 404 en JSON en
  // vez de la vista. Render expone la URL pública de este servicio en RENDER_EXTERNAL_URL, así
  // que compararlas detecta el error sin intervención manual.
  const appPublicUrl = process.env.APP_PUBLIC_URL ? normalizeOrigin(process.env.APP_PUBLIC_URL) : '';
  const renderExternalUrl = process.env.RENDER_EXTERNAL_URL
    ? normalizeOrigin(process.env.RENDER_EXTERNAL_URL)
    : '';

  if (appPublicUrl) {
    logger.log(`APP_PUBLIC_URL (enlaces de correo) = ${appPublicUrl}`);
  } else if (process.env.NODE_ENV === 'production') {
    logger.warn(
      'APP_PUBLIC_URL no está definida: los enlaces de los correos usarán ' +
        'http://localhost:5173 y no funcionarán en producción.',
    );
  }

  if (appPublicUrl && renderExternalUrl && appPublicUrl === renderExternalUrl) {
    logger.error(
      'APP_PUBLIC_URL apunta a esta misma API, así que los enlaces de los correos ' +
        `(p. ej. /recuperar-contrasena) devolverán JSON 404. Debe ser la URL del frontend ` +
        `(p. ej. https://hisdata-web.onrender.com), no ${renderExternalUrl}.`,
    );
  }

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
