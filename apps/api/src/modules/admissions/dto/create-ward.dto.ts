import { IsString } from 'class-validator';

export class CreateWardDto {
  @IsString()
  name: string;
}
