import { ArrayNotEmpty, IsArray, IsNotEmpty, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateInterestDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  interests: string[];
}
