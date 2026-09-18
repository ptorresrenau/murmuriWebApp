import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsUUID, Max, Min } from 'class-validator';

export class CreatePhotoDto {
  @IsUUID('all')
  @IsNotEmpty()
  id_user: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  position: number;
}
