import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * Extrae un mensaje legible del payload de una HttpException (Nest envuelve el mensaje
 * en un objeto { statusCode, message, error }). Una excepción estándar debe devolver
 * texto y las validaciones, un arreglo de textos: así el cliente puede mostrarlo.
 */
function extractMessage(exception: unknown, isHttpException: boolean): string | string[] {
  if (!isHttpException) {
    return 'Ha ocurrido un error inesperado. Intente nuevamente más tarde.';
  }

  const payload = (exception as HttpException).getResponse();
  if (typeof payload === 'string') return payload;

  if (payload && typeof payload === 'object') {
    const candidate = (payload as { message?: unknown }).message;
    if (typeof candidate === 'string') return candidate;
    if (Array.isArray(candidate)) {
      return candidate.filter((item): item is string => typeof item === 'string');
    }
  }

  return (exception as HttpException).message;
}

/**
 * Captura toda excepción no manejada.
 * Regla de seguridad del proyecto: nunca exponer stack traces, consultas SQL,
 * rutas de archivos ni datos clínicos/credenciales en la respuesta al cliente.
 * El detalle completo se registra únicamente en el log técnico del servidor.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const clientMessage = extractMessage(exception, isHttpException);

    // Log técnico interno (nunca se envía al cliente)
    this.logger.error({
      path: request.url,
      method: request.method,
      status,
      error: isHttpException ? exception.message : (exception as Error)?.stack,
    });

    response.status(status).json({
      statusCode: status,
      message: clientMessage,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}
