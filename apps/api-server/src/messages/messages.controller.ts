import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post()
  @Auth()
  create(@Body() createMessageDto: CreateMessageDto, @GetUser() user: User) {
    return this.messagesService.create(user.id_user, createMessageDto);
  }

  @Get(':idConversation')
  @Auth()
  findAllConversationMessages(
    @Param('idConversation') idConversation: string,
    @GetUser() user: User,
  ) {
    return this.messagesService.findAllConversationMessages(user.id_user, idConversation);
  }

  @Get()
  @Auth()
  getUnreadCounts(@GetUser() user: User) {
    return this.messagesService.getUnreadCounts(user.id_user);
  }

  @Patch(':idConversation')
  @Auth()
  markAsRead(@Param('idConversation') idConversation: string, @GetUser() user: User) {
    return this.messagesService.markAllAsRead(idConversation, user.id_user);
  }
}
