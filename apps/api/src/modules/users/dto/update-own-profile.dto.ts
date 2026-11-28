import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * Datos que el propio usuario puede editar de su perfil.
 * El correo electrónico no se incluye: lo asigna la institución.
 */
export class UpdateOwnProfileDto {
  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El nombre debe tener al menos 2 caracteres.' })
  @MaxLength(80)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2, { message: 'El apellido debe tener al menos 2 caracteres.' })
  @MaxLength(80)
  lastName?: string;
}
