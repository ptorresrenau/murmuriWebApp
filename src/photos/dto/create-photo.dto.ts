import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class CreatePhotoDto {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  position: number;
}
