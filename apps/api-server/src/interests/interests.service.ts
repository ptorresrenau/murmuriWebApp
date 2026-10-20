import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateInterestDto } from './dto/create-interest.dto';
import { In, Repository } from 'typeorm';
import { Interest } from './entities/interest.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { MAX_INTERESTS } from '../common/constants/api-server.constants';

@Injectable()
export class InterestsService {
  constructor(
    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,
  ) {}

  async create(id_user: string, createInterestDto: CreateInterestDto) {
    const { interests } = createInterestDto;

    const currentInterests = await this.findAll(id_user);

    if (currentInterests.interests.length + interests.length > MAX_INTERESTS) {
      throw new BadRequestException(`You can only have a maximum of ${MAX_INTERESTS} interests.`);
    }

    const cleanedInterests = interests.map((i) => i.trim().toLowerCase());

    await this.interestRepository
      .createQueryBuilder()
      .insert()
      .into(Interest)
      .values(cleanedInterests.map((interest) => ({ id_user, interest })))
      .orIgnore()
      .execute();
  }

  async findAll(id_user: string) {
    const allInterests = await this.interestRepository.findBy({ id_user });

    return { interests: allInterests.map((i) => i.interest) };
  }

  async remove(id_user: string, createInterestDto: CreateInterestDto) {
    const { interests } = createInterestDto;

    await this.interestRepository.delete({
      id_user,
      interest: In(interests),
    });
  }
}
