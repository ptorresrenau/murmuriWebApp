import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { InterestsService } from './interests.service';
import { CreateInterestDto } from './dto/create-interest.dto';

@Controller('interests')
export class InterestsController {
  constructor(private readonly interestsService: InterestsService) {}

  @Post(':id_user')
  create(
    @Param('id_user', ParseUUIDPipe) id_user: string,
    @Body() createInterestDto: CreateInterestDto,
  ) {
    return this.interestsService.create(id_user, createInterestDto);
  }

  @Get(':id_user')
  findAll(@Param('id_user', ParseUUIDPipe) id_user: string) {
    return this.interestsService.findAll(id_user);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string, @Body() createInterestDto: CreateInterestDto) {
    return this.interestsService.remove(id, createInterestDto);
  }
}
