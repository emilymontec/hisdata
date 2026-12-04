import { Transform } from 'class-transformer';
import { IsEmail } from 'class-validator';

export class RequestPasswordResetDto {
  // Normaliza espacios accidentales (autocompletado móvil, copiar/pegar) antes de validar.
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail({}, { message: 'Debe proporcionar un correo electrónico válido.' })
  email: string;
}
