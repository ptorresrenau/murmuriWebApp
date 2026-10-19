import { Injectable, InternalServerErrorException } from '@nestjs/common';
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
      throw new InternalServerErrorException(
        `You can only have a maximum of ${MAX_INTERESTS} interests.`,
      );
    }

    const cleanedInterests = interests.map((interest) => interest.trim().toLowerCase());
    try {
      await this.interestRepository
        .createQueryBuilder()
        .insert()
        .into(Interest)
        .values(
          cleanedInterests.map((interest) => {
            return { id_user, interest };
          }),
        )
        .orIgnore()
        .execute();
      return 'Interests added: ' + interests;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  async findAll(id_user: string) {
    const allInterests = await this.interestRepository.findBy({ id_user });

    return { interests: allInterests.map((i) => i.interest) };
  }

  async remove(id_user: string, createInterestDto: CreateInterestDto) {
    const { interests } = createInterestDto;

    try {
      await this.interestRepository.delete({
        id_user,
        interest: In(interests),
      });
      return `Interests removed: ${interests}`;
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }
}
