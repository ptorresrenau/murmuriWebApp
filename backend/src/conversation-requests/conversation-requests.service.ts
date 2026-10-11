import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateConversationRequestDto } from './dto/create-conversation-request.dto';
import { In, MoreThan, LessThan, Repository } from 'typeorm';
import { ConversationRequest } from './entities/conversation-request.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../auth/entities/user.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { ConversationRequestInfo, UserReceiverInfo } from '@murmuriWebApp/shared/src/index';
import { Photo } from '../photos/entities/photo.entity';
import { ConversationRequestStatus } from './interfaces/conversation-requests-status.controller.enum';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ConversationRequestsService {
  constructor(
    @InjectRepository(ConversationRequest)
    private readonly conversationRequestRepository: Repository<ConversationRequest>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,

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
    const isMatch = await this.conversationRequestRepository.findOne({
      where: {
        idUserReceiver: id_user,
        idUserSender: idUserReceiver,
        reqStatus: ConversationRequestStatus.PENDING,
      },
    });

    if (isMatch) {
      this.conversationRequestRepository.update(
        {
          idConversationRequest: In([
            newConversationRequest.idConversationRequest,
            isMatch.idConversationRequest,
          ]),
        },
        { reqStatus: ConversationRequestStatus.MATCHED },
      );
      this.eventEmitter.emit('isMatch', { id_user, idUserReceiver });
    }
    return newConversationRequest;
  }

  async findAll(id_user: string): Promise<ConversationRequestInfo[]> {
    const existingRequests = await this.conversationRequestRepository.findBy({
      idUserSender: id_user,
      reqStatus: ConversationRequestStatus.PENDING,
    });

    return Promise.all(
      existingRequests.map(async (req) => {
        const [user, photo] = await Promise.all([
          this.userRepository.findOneBy({ id_user: req.idUserReceiver }),
          this.photoRepository.findOne({
            where: { id_user: req.idUserReceiver, position: 0 },
          }),
        ]);

        return {
          reqMessage: req.reqMessage,
          sentAt: req.sentAt,
          expiresAt: req.expiresAt,
          userReceiver: {
            idUserReceiver: req.idUserReceiver,
            fullName: user?.fullName ?? 'Unknown',
            photoUrl: photo?.url ?? null,
          },
        };
      }),
    );
  }

  @Cron(CronExpression.EVERY_8_HOURS)
  async marcExpiredRequests() {
    await this.conversationRequestRepository.update(
      {
        reqStatus: ConversationRequestStatus.PENDING,
        expiresAt: LessThan(new Date()),
      },
      {
        reqStatus: ConversationRequestStatus.EXPIRED,
      },
    );
  }
  // remove(id: number) {
  //   return `This action removes a #${id} conversationRequest`;
  // }
}
