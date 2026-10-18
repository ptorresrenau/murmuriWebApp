import { BadRequestException, Injectable } from '@nestjs/common';
import { MoreThan, Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { OnEvent } from '@nestjs/event-emitter';
import { ConversationInfo } from '@murmuriWebApp/shared';
import { User } from '../auth/entities/user.entity';
import { Photo } from '../photos/entities/photo.entity';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,

    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,

    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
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

  // remove(id: number) {
  //   return `This action removes a #${id} conversation`;
  // }

  @OnEvent('isMatch')
  async handleMatch(payload: { id_user: string; idUserReceiver: string }) {
    console.log(payload);
    let { id_user: idUserMin, idUserReceiver: idUserMax } = payload;

    if (idUserMax.localeCompare(idUserMin) < 1) {
      const temp = idUserMax;
      idUserMax = idUserMin;
      idUserMin = temp;
    }

    const actualDate = new Date();

    const existingConversation = await this.conversationsRepository.findOne({
      where: {
        idUserMin,
        idUserMax,
        expiresAt: MoreThan(actualDate),
      },
    });
    if (existingConversation) {
      throw new BadRequestException(`These users has already an active conversation.`);
    }
    const newConversationRequest = this.conversationsRepository.create({
      idUserMin,
      idUserMax,
    });
    await this.conversationsRepository.save(newConversationRequest);
  }
}
