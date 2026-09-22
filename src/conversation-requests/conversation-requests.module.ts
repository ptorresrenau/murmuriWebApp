import { Module } from '@nestjs/common';
import { ConversationRequestsService } from './conversation-requests.service';
import { ConversationRequestsController } from './conversation-requests.controller';
import { AuthModule } from '../auth/auth.module';
import { ConversationRequest } from './entities/conversation-request.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  controllers: [ConversationRequestsController],
  providers: [ConversationRequestsService],
  imports: [TypeOrmModule.forFeature([ConversationRequest]), AuthModule],
  exports: [ConversationRequestsService, TypeOrmModule],
})
export class ConversationRequestsModule {}
