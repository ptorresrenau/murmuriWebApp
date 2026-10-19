import {
  BadRequestException,
  Injectable,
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
import { Interest } from '../interests/entities/interest.entity';
import { Photo } from '../photos/entities/photo.entity';
import { AuthResponse, PublicProfile } from '@murmuriWebApp/shared';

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

  async create(createUserDto: CreateUserDto): Promise<AuthResponse> {
    const exists = await this.userRepository.findOneBy({ email: createUserDto.email });
    if (exists) throw new BadRequestException('Email already registered');

    const { password, ...userData } = createUserDto;
    const user = this.userRepository.create({
      ...userData,
      password: bcrypt.hashSync(password, 10),
    });
    await this.userRepository.save(user);

    return this.buildAuthResponse(user, this.getJwtToken({ id: user.id_user }));
  }

  async login(loginUserDto: LoginUserDto): Promise<AuthResponse> {
    const { password, email } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { id_user: true, email: true, password: true },
    });

    if (!user || !bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResponse(user, this.getJwtToken({ id: user.id_user }));
  }

  async checkAuthStatus(user: User): Promise<AuthResponse> {
    return this.buildAuthResponse(user, this.getJwtToken({ id: user.id_user }));
  }

  async getPublicProfile(id_user: string): Promise<PublicProfile> {
    const user = await this.userRepository.findOne({
      where: { id_user },
      select: { id_user: true, fullName: true },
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
      interests: interests.map((i) => i.interest),
      photos,
    };
  }

  async updateFullName(user: User, newFullName: string) {
    if (!newFullName || newFullName.length === 0) {
      throw new BadRequestException('Name cannot be empty');
    }

    const result = await this.userRepository.update(
      { id_user: user.id_user },
      { fullName: newFullName },
    );

    if (result.affected === 0) {
      throw new NotFoundException(`User ${user.id_user} not found`);
    }

    return { fullName: newFullName };
  }

  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);
    return token;
  }

  private buildAuthResponse(user: User, token: string): AuthResponse {
    return {
      id_user: user.id_user,
      email: user.email,
      fullName: user.fullName,
      interests: [],
      photos: [],
      token,
    };
  }
}
