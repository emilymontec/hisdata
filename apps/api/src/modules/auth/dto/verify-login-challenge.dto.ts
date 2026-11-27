import { IsString, IsUUID, Length } from 'class-validator';

export class VerifyLoginChallengeDto {
  @IsUUID()
  challengeId: string;

  @IsString()
  @Length(6, 6, { message: 'El código de verificación tiene 6 dígitos.' })
  code: string;
}
