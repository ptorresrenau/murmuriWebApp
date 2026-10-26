import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../auth/entities/user.entity';
import { Photo } from '../photos/entities/photo.entity';
import { Interest } from '../interests/entities/interest.entity';
import { initialData } from './data/seed-data';

@Injectable()
export class SeedService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,
  ) {}

  async runSeed() {
    await this.deleteTables();
    await this.insertUsers();
    return 'SEED_EXECUTED';
  }

  private async deleteTables() {
    await this.interestRepository.createQueryBuilder().delete().execute();
    await this.photoRepository.createQueryBuilder().delete().execute();
    await this.userRepository.createQueryBuilder().delete().execute();
  }

  private async insertUsers() {
    for (const seedUser of initialData.users) {
      const user = this.userRepository.create({
        email: seedUser.email,
        fullName: seedUser.fullName,
        password: seedUser.password,
        role: seedUser.role ?? 'user',
        isActive: seedUser.isActive ?? true,
      });
      const savedUser = await this.userRepository.save(user);

      if (seedUser.interests?.length) {
        const interests = seedUser.interests.map((i) =>
          this.interestRepository.create({
            id_user: savedUser.id_user,
            interest: i,
          }),
        );
        await this.interestRepository.save(interests);
      }

      if (seedUser.photos?.length) {
        const photos = seedUser.photos.map((p) =>
          this.photoRepository.create({
            id_user: savedUser.id_user,
            position: p.position,
            url: p.url,
          }),
        );
        await this.photoRepository.save(photos);
      }
    }
  }
}
