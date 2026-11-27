import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CatalogsService } from './catalogs.service';

@ApiTags('catalogs')
@ApiBearerAuth()
@Controller('catalogs')
export class CatalogsController {
  constructor(private readonly catalogsService: CatalogsService) {}

  // Sin @Roles(): cualquier usuario autenticado puede buscar en los catálogos de referencia.
  @Get('cie10')
  searchDiagnoses(@Query('q') q: string) {
    return this.catalogsService.searchDiagnoses(q ?? '');
  }

  @Get('cups')
  searchProcedures(@Query('q') q: string) {
    return this.catalogsService.searchProcedures(q ?? '');
  }
}
