import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateConversationRequestDto } from './dto/create-conversation-request.dto';
import { MoreThan, Repository } from 'typeorm';
import { ConversationRequest } from './entities/conversation-request.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../auth/entities/user.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ConversationRequestsService {
  constructor(
    @InjectRepository(ConversationRequest)
    private readonly conversationRequestRepository: Repository<ConversationRequest>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly eventEmitter: EventEmitter2,
  ) {}
  async create(id_user: string, createConversationRequestDto: CreateConversationRequestDto) {
    const { idUserReceiver, reqMessage } = createConversationRequestDto;
    if (id_user === idUserReceiver) {
      throw new BadRequestException('You cannot send a request to yourself');
    }

    const existingReceiver = await this.userRepository.findOneBy({ id_user: idUserReceiver });
    if (!existingReceiver) {
      throw new BadRequestException(`The user ${idUserReceiver} does not exist`);
    }

    const actualDate = new Date();

    const existingConversationRequest = await this.conversationRequestRepository.findOne({
      where: {
        idUserSender: id_user,
        idUserReceiver,
        expiresAt: MoreThan(actualDate),
      },
    });

    if (existingConversationRequest) {
      throw new BadRequestException(
        `This user has already an active conversation request towards user ${idUserReceiver}`,
      );
    }

    const newConversationRequest = this.conversationRequestRepository.create({
      idUserSender: id_user,
      idUserReceiver,
      reqMessage,
    });
    await this.conversationRequestRepository.save(newConversationRequest);

    //ADEMÁS COMPROBAMOS QUE NO HAYA UN REQUEST DEL OTRO USUARIO A ESTE, EN CUYO CASO EMITIMOS EVENTO MATCH
    const isMatch = await this.conversationRequestRepository.find({
      where: {
        idUserReceiver: id_user,
        idUserSender: idUserReceiver,
        expiresAt: MoreThan(actualDate),
      },
    });

    if (isMatch.length > 0) this.eventEmitter.emit('isMatch', { id_user, idUserReceiver });
    return newConversationRequest;
  }

  async findAll(id_user: string) {
    return await this.conversationRequestRepository.findBy({ idUserSender: id_user });
  }

  // remove(id: number) {
  //   return `This action removes a #${id} conversationRequest`;
  // }
}
