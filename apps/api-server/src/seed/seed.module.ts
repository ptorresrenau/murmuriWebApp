import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';
import { User } from '../auth/entities/user.entity';
import { Photo } from '../photos/entities/photo.entity';
import { Interest } from '../interests/entities/interest.entity';
import { AuthModule } from '../auth/auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  controllers: [SeedController],
  providers: [SeedService],
  imports: [AuthModule, ConfigModule, TypeOrmModule.forFeature([User, Photo, Interest])],
})
export class SeedModule {}
