import { PartialType } from '@nestjs/mapped-types';
import { CreatePhotoDto } from './create-photo.dto';
import { IsInt, IsNumber, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePhotoDto extends PartialType(CreatePhotoDto) {
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(3)
  position: number;
}
