import { Controller, Get } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';

/**
 * Controlador raíz de la API.
 * Responde en GET / (fuera del prefijo global api/v1) con información básica,
 * para que acceder a la raíz no devuelva un 404. Es público: no requiere autenticación.
 */
@Controller()
export class AppController {
  @Get()
  @Public()
  getRoot() {
    return {
      name: 'HISDATA API',
      status: 'ok',
      version: '0.1.0',
      docs: '/api/docs',
      timestamp: new Date().toISOString(),
    };
  }
}
