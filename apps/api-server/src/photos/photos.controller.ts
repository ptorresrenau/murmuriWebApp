import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common';
import { PhotosService } from './photos.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { photoFilter } from './helpers/index';
import { memoryStorage } from 'multer';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';

@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Post()
  @Auth()
  @UseInterceptors(
    FileInterceptor('photo', {
      fileFilter: photoFilter,
      storage: memoryStorage(),
    }),
  )
  create(
    @Body() createPhotoDto: CreatePhotoDto,
    @UploadedFile() photoFile: Express.Multer.File,
    @GetUser() user: User,
  ) {
    if (!photoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    return this.photosService.create(user.id_user, createPhotoDto, photoFile);
  }

  @Get('user/')
  @Auth()
  findUserPhotos(@GetUser() user: User) {
    return this.photosService.findUserPhotos(user.id_user);
  }

  @Patch()
  @Auth()
  @UseInterceptors(
    FileInterceptor('photo', {
      fileFilter: photoFilter,
      storage: memoryStorage(),
    }),
  )
  update(
    @Body('position') position: number,
    @UploadedFile() newPhotoFile: Express.Multer.File,
    @GetUser() user: User,
  ) {
    if (!newPhotoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    return this.photosService.update(user.id_user, position, newPhotoFile);
  }

  @Delete()
  @Auth()
  @HttpCode(204)
  remove(@Body('id_photo', ParseUUIDPipe) id_photo: string, @GetUser() user: User) {
    return this.photosService.remove(user.id_user, id_photo);
  }
}
