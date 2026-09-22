import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ConversationRequestsService } from './conversation-requests.service';
import { CreateConversationRequestDto } from './dto/create-conversation-request.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('conversation-requests')
export class ConversationRequestsController {
  constructor(private readonly conversationRequestsService: ConversationRequestsService) {}

  @Post()
  @Auth()
  create(
    @Body() createConversationRequestDto: CreateConversationRequestDto,
    @GetUser() user: User,
  ) {
    return this.conversationRequestsService.create(user.id_user, createConversationRequestDto);
  }

  @Get()
  findAll() {
    return this.conversationRequestsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.conversationRequestsService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.conversationRequestsService.remove(+id);
  }
}
