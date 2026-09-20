import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class CreatePhotoDto {
  @IsUUID('all')
  //@IsNotEmpty()
  @IsOptional()
  id_user: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  position: number;
}
