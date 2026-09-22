import { BadRequestException, Injectable } from '@nestjs/common';
import { MoreThan, Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class ConversationsService {
  constructor(
    @InjectRepository(Conversation)
    private readonly conversationsRepository: Repository<Conversation>,
  ) {}

  async findAll(id_user: string) {
    return this.conversationsRepository.find({
      where: [{ idUserMin: id_user }, { idUserMax: id_user }],
    });
  }

  findOne(id: number) {
    return `This action returns a #${id} conversation`;
  }

  remove(id: number) {
    return `This action removes a #${id} conversation`;
  }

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
