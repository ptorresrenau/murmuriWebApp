import { Module } from '@nestjs/common';
import { ConversationsService } from './conversations.service';
import { ConversationsController } from './conversations.controller';
import { AuthModule } from '../auth/auth.module';
import { Conversation } from './entities/conversation.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  controllers: [ConversationsController],
  providers: [ConversationsService],
  imports: [TypeOrmModule.forFeature([Conversation]), AuthModule],
  exports: [ConversationsService, TypeOrmModule],
})
export class ConversationsModule {}
