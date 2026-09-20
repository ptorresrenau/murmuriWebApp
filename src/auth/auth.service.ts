import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, LoginUserDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { PublicProfileResponse } from './interfaces/public-profile-response.interface';
import { Interest } from '../interests/entities/interest.entity';
import { Photo } from '../photos/entities/photo.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Interest)
    private readonly interestRepository: Repository<Interest>,

    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,

    private readonly jwtService: JwtService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    try {
      const { password, ...userData } = createUserDto;
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password, 10),
      });
      await this.userRepository.save(user);

      return {
        ...user,
        token: this.getJwtToken({ id: user.id_user }),
      };
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async login(loginUserDto: LoginUserDto) {
    const { password, email } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { id_user: true, email: true, password: true },
    });

    if (!user) throw new UnauthorizedException('Credentials are not valid (email)');

    if (!bcrypt.compareSync(password, user.password))
      throw new UnauthorizedException('Credentials are not valid (password)');

    return {
      ...user,
      token: this.getJwtToken({ id: user.id_user }),
    };
  }

  async checkAuthStatus(user: User) {
    return {
      ...user,
      token: this.getJwtToken({ id: user.id_user }),
    };
  }

  async getPublicProfile(id_user: string): Promise<PublicProfileResponse> {
    // const publicUserData = await this.userRepository
    //   .createQueryBuilder('users')
    //   .select(['users.id_user', 'users.fullName', 'users.audio'])
    //   .where('id_user=:id_user', { id_user })
    //   .getRawOne();

    // const publicInterestsData: string[] = (
    //   await this.interestRepository
    //     .createQueryBuilder('interests')
    //     .select(['interests.interest'])
    //     .where('id_user=:id_user', { id_user })
    //     .getRawMany()
    // ).map((i) => i.interests_interest);

    // const publicPhotosData: { position: number; url: string }[] = await this.photoRepository
    //   .createQueryBuilder('photos')
    //   .select(['photos.position', 'photos.url'])
    //   .where('photos.id_user = :id_user', { id_user })
    //   .getRawMany();

    const user = await this.userRepository.findOne({
      where: { id_user },
      select: { id_user: true, fullName: true, audio: true },
    });

    if (!user) throw new NotFoundException('User not found');

    const [photos, interests] = await Promise.all([
      this.photoRepository.find({
        where: { id_user },
        select: { position: true, url: true },
      }),
      this.interestRepository.find({
        where: { id_user },
        select: { interest: true },
      }),
    ]);

    return {
      id_user: user.id_user,
      fullName: user.fullName,
      audio: user.audio,
      interests: interests.map((i) => i.interest),
      photos,
    };
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  private handleDBErrors(error: any): never {
    if (error.code === '23505') throw new BadRequestException(error.detail);

    console.log(error);

    throw new InternalServerErrorException('Please check server logs');
  }
}
