import { IsString, IsUUID, MinLength } from 'class-validator';

export class NewMessageDto {
  @IsUUID()
  idConversation: string;

  @IsString()
  @MinLength(1)
  message: string;
}
