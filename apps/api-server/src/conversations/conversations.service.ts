import { BadRequestException, Injectable } from '@nestjs/common';
import { MoreThan, Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { OnEvent } from '@nestjs/event-emitter';
import { ConversationInfo } from '@murmuriWebApp/shared';
import { User } from '../auth/entities/user.entity';
import { Photo } from '../photos/entities/photo.entity';
import { CONVERSATION_EXPIRY_DAYS } from '../common/constants/api-server.constants';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,

    private readonly eventEmitter: EventEmitter2,
  ) {}

  async findAll(id_user: string): Promise<ConversationInfo[]> {
    const conversations = await this.conversationsRepository.find({
      where: [{ idUserMin: id_user }, { idUserMax: id_user }],
    });

    return Promise.all(
      conversations.map(async (conv) => {
        const otherUserId = conv.idUserMin === id_user ? conv.idUserMax : conv.idUserMin;

        const [user, photo] = await Promise.all([
          this.usersRepository.findOneBy({ id_user: otherUserId }),
          this.photoRepository.findOne({ where: { id_user: otherUserId, position: 0 } }),
        ]);

        return {
          idConversation: conv.idConversation,
          expiresAt: conv.expiresAt,
          otherUser: {
            id_user: otherUserId,
            fullName: user?.fullName ?? 'Unknown',
            photoUrl: photo?.url ?? null,
          },
        };
      }),
    );
  }

  @OnEvent('isMatch')
  async handleMatch(payload: {
    idUserA: string;
    idUserB: string;
    messages: [{ from: string; content: string }, { from: string; content: string }];
  }) {
    const [idUserMin, idUserMax] = [payload.idUserA, payload.idUserB].sort();

    const actualDate = new Date();

    let idConversation = null;
    const existingConversation = await this.conversationsRepository.findOne({
      where: {
        idUserMin,
        idUserMax,
        expiresAt: MoreThan(actualDate),
      },
    });
    if (existingConversation) {
      idConversation = existingConversation.idConversation;
      const newExpiry = new Date(Date.now() + CONVERSATION_EXPIRY_DAYS * 24 * 60 * 60 * 1000);
      await this.conversationsRepository.update(
        { idConversation: existingConversation.idConversation },
        { expiresAt: newExpiry },
      );
    } else {
      const newConversationRequest = this.conversationsRepository.create({
        idUserMin,
        idUserMax,
      });
      await this.conversationsRepository.save(newConversationRequest);
      idConversation = newConversationRequest.idConversation;
    }

    this.eventEmitter.emit('newMessagesFromRequest', {
      idConversation,
      messages: payload.messages,
    });
  }
}
