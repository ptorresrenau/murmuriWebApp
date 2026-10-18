import { IsString, IsUUID, MinLength, MaxLength } from 'class-validator';

export class CreateConversationRequestDto {
  @IsUUID()
  idUserReceiver: string;

  @IsString()
  @MinLength(1)
  @MaxLength(160)
  reqMessage: string;
}
