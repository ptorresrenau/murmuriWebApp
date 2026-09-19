import { Module } from '@nestjs/common';
import { InterestsService } from './interests.service';
import { InterestsController } from './interests.controller';
import { AuthModule } from '../auth/auth.module';
import { Interest } from './entities/interest.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  controllers: [InterestsController],
  providers: [InterestsService],
  imports: [TypeOrmModule.forFeature([Interest]), AuthModule],
  exports: [InterestsService, TypeOrmModule],
})
export class InterestsModule {}
