import { IsString, IsUUID, MinLength } from 'class-validator';

export class CreateMessageDto {
  @IsUUID()
  idConversation: string;

  @IsString()
  @MinLength(1)
  messageContent: string;
}
