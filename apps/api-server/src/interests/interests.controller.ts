import { Controller, Get, Post, Body, Delete, HttpCode } from '@nestjs/common';
import { InterestsService } from './interests.service';
import { CreateInterestDto } from './dto/create-interest.dto';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('interests')
export class InterestsController {
  constructor(private readonly interestsService: InterestsService) {}

  @Post()
  @Auth()
  @HttpCode(204)
  create(@Body() createInterestDto: CreateInterestDto, @GetUser() user: User) {
    return this.interestsService.create(user.id_user, createInterestDto);
  }

  @Get()
  @Auth()
  findAll(@GetUser() user: User) {
    return this.interestsService.findAll(user.id_user);
  }

  @Delete()
  @Auth()
  @HttpCode(204)
  remove(@Body() createInterestDto: CreateInterestDto, @GetUser() user: User) {
    return this.interestsService.remove(user.id_user, createInterestDto);
  }
}
