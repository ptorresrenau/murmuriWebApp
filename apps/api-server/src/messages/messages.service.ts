import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Not, Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { Conversation } from '../conversations/entities/conversation.entity';
import { MessagesWsGateway } from '../messages-ws/messages-ws.gateway';
import { ConversationMessage } from '@murmuriWebApp/shared';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,

    @InjectRepository(Message)
    private readonly messagesRepository: Repository<Message>,

    private readonly messagesWsGateway: MessagesWsGateway,
  ) {}

  @OnEvent('newMessagesFromRequest')
  async handleNewMessagesFromRequest(payload: {
    idConversation: string;
    messages: [{ from: string; content: string }, { from: string; content: string }];
  }) {
    const { idConversation, messages } = payload;

    const existingConversation = await this.conversationsRepository.findOne({
      where: [{ idConversation, expiresAt: MoreThan(new Date()) }],
    });

    if (!existingConversation) {
      throw new NotFoundException('This user has not any active conversation with this id');
    }

    const newMessages = messages.map((msg) => {
      return this.messagesRepository.create({
        idConversation,
        idUser: msg.from,
        messageContent: msg.content,
      });
    });

    await this.messagesRepository.save(newMessages);
  }

  async create(idUser: string, createMessageDto: CreateMessageDto): Promise<ConversationMessage> {
    const { idConversation, messageContent } = createMessageDto;

    const existingConversation = await this.conversationsRepository.findOne({
      where: [
        { idConversation, idUserMin: idUser, expiresAt: MoreThan(new Date()) },
        { idConversation, idUserMax: idUser, expiresAt: MoreThan(new Date()) },
      ],
    });
    if (!existingConversation) {
      throw new NotFoundException('This user has not any active conversation with this id');
    }

    const newMessage = this.messagesRepository.create({
      idConversation,
      idUser,
      messageContent,
    });

    const idUserReceiver =
      existingConversation.idUserMin === idUser
        ? existingConversation.idUserMax
        : existingConversation.idUserMin;

    await this.messagesRepository.save(newMessage);

    this.messagesWsGateway.emitNewMessage(newMessage, idUserReceiver);

    return newMessage;
  }

  async findAllConversationMessages(
    idUser: string,
    idConversation: string,
  ): Promise<ConversationMessage[]> {
    const existingConversation = await this.conversationsRepository.findOne({
      where: [
        { idConversation, idUserMin: idUser, expiresAt: MoreThan(new Date()) },
        { idConversation, idUserMax: idUser, expiresAt: MoreThan(new Date()) },
      ],
    });

    if (!existingConversation) {
      throw new NotFoundException('This user has not any active conversation with this id');
    }

    const conversationMessages = await this.messagesRepository.findBy({ idConversation });
    return conversationMessages;
  }

  async getUnreadCounts(idUser: string): Promise<Record<string, number>> {
    const rows = await this.messagesRepository
      .createQueryBuilder('m')
      .select('m.idConversation', 'idConversation')
      .addSelect('COUNT(*)', 'count')
      .innerJoin('conversations', 'c', 'c.idConversation = m.idConversation')
      .where('(c.idUserMin = :idUser OR c.idUserMax = :idUser)', { idUser })
      .andWhere('m.idUser != :idUser', { idUser })
      .andWhere('m.isRead = false')
      .groupBy('m.idConversation')
      .getRawMany();

    return Object.fromEntries(rows.map((r) => [r.idConversation, Number(r.count)]));
  }

  async markAllAsRead(idConversation: string, idUser: string) {
    const existingConversation = await this.conversationsRepository.findOne({
      where: [
        { idConversation, idUserMin: idUser, expiresAt: MoreThan(new Date()) },
        { idConversation, idUserMax: idUser, expiresAt: MoreThan(new Date()) },
      ],
    });

    if (!existingConversation) {
      throw new NotFoundException('This user has not any active conversation with this id');
    }
    const result = await this.messagesRepository.update(
      {
        idConversation,
        idUser: Not(idUser),
        isRead: false,
      },
      { isRead: true },
    );

    return result.affected !== 0 && result.affected !== undefined;
  }
}
