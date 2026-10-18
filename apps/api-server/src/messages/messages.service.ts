import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { Conversation } from '../conversations/entities/conversation.entity';
import { MessagesWsGateway } from '../messages-ws/messages-ws.gateway';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,

    @InjectRepository(Message)
    private readonly messagesRepository: Repository<Message>,

    private readonly messagesWsGateway: MessagesWsGateway,
  ) {}

  async create(idUser: string, createMessageDto: CreateMessageDto) {
    const { idConversation, messageContent } = createMessageDto;

    //TO DO: COMPROBAR QUE EL USUARIO SEA PARTICIPE
    const existingConversation = await this.conversationsRepository.findOneBy({ idConversation });
    if (existingConversation) {
      try {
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

        //EMITE WEBSOCKET
        this.messagesWsGateway.emitNewMessage(newMessage, idUserReceiver);

        return newMessage;
      } catch (error) {
        throw new InternalServerErrorException(error);
      }
    } else throw new BadRequestException('This conversation does not exist');
  }

  async findAllConversationMessages(idUser: string, idConversation: string) {
    const existingConversation = await this.conversationsRepository.findOneBy({ idConversation });

    if (
      existingConversation &&
      existingConversation.expiresAt > new Date() &&
      (existingConversation.idUserMin === idUser || existingConversation.idUserMax === idUser)
    ) {
      const conversationMessages = await this.messagesRepository.findBy({ idConversation });
      return conversationMessages;
    } else throw new BadRequestException('This user has not any active conversation with this id');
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
