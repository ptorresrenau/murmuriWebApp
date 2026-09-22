import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';
import { Conversation } from '../conversations/entities/conversation.entity';

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,

    @InjectRepository(Message)
    private readonly messagesRepository: Repository<Message>,
  ) {}

  async create(idUser: string, createMessageDto: CreateMessageDto) {
    const { idConversation, messageContent } = createMessageDto;
    const existingConversation = await this.conversationsRepository.findOneBy({ idConversation });
    console.log(existingConversation);
    if (existingConversation) {
      try {
        const newMessage = this.messagesRepository.create({
          idConversation,
          idUser,
          messageContent,
        });

        await this.messagesRepository.save(newMessage);
        return newMessage;
      } catch (error) {
        throw new InternalServerErrorException(error);
      }
    } else throw new BadRequestException('This conversation does not exist');
  }

  findAll() {
    return `This action returns all messages`;
  }

  findOne(id: number) {
    return `This action returns a #${id} message`;
  }

  remove(id: number) {
    return `This action removes a #${id} message`;
  }
}
