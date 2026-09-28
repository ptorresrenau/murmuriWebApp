import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  ParseUUIDPipe,
  Res,
  StreamableFile,
} from '@nestjs/common';
import { PhotosService } from './photos.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { photoFilter, photoNamer } from './helpers/index';
import { diskStorage, memoryStorage } from 'multer';
import type { Response } from 'express';
import { Auth } from '../auth/decorators/auth.decorator';
import { GetUser } from '../common/decorators/get-user.decorator';
import { User } from '../auth/entities/user.entity';
import { createReadStream } from 'node:fs';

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

  @Get(':photo_name')
  //@Auth()
  async findOnePhoto(@Param('photo_name') photoName: string) {
    const { path, mimeType } = await this.photosService.getStaticPhoto(photoName);

    return new StreamableFile(createReadStream(path), { type: mimeType });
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
    @Body('id_photo', ParseUUIDPipe) id_photo: string,
    @UploadedFile() newPhotoFile: Express.Multer.File,
    @GetUser() user: User,
  ) {
    if (!newPhotoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    return this.photosService.update(user.id_user, id_photo, newPhotoFile);
  }

  @Delete()
  @Auth()
  remove(@Body('id_photo', ParseUUIDPipe) id_photo: string, @GetUser() user: User) {
    return this.photosService.remove(user.id_user, id_photo);
  }
}
