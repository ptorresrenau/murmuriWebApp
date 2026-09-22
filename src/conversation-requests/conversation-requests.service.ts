import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateConversationRequestDto } from './dto/create-conversation-request.dto';
import { MoreThan, Repository } from 'typeorm';
import { ConversationRequest } from './entities/conversation-request.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class ConversationRequestsService {
  constructor(
    @InjectRepository(ConversationRequest)
    private readonly conversationRequestRepository: Repository<ConversationRequest>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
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
    console.log(existingConversationRequest);
    // const resultat = await elTeuRepository.findOne({
    // where: {
    //     fecha: LessThan(dataLimit)
    // }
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
    return newConversationRequest;
  }

  findAll() {
    return `This action returns all conversationRequests`;
  }

  findOne(id: number) {
    return `This action returns a #${id} conversationRequest`;
  }

  remove(id: number) {
    return `This action removes a #${id} conversationRequest`;
  }
}
