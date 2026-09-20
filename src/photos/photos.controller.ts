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
} from '@nestjs/common';
import { PhotosService } from './photos.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
//import { UpdatePhotoDto } from './dto/update-photo.dto'; De momento no permito cambiar nada, solo el propio archivo
import { FileInterceptor } from '@nestjs/platform-express';
import { photoFilter, photoNamer } from './helpers/index';
import { diskStorage, memoryStorage } from 'multer';
import type { Response } from 'express';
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

  @Get('user/:id_user')
  findUserPhotos(@Param('id_user', ParseUUIDPipe) id: string) {
    return this.photosService.findUserPhotos(id);
  }

  @Get(':photo_name')
  findOnePhoto(@Res() res: Response, @Param('photo_name') photoName: string) {
    const path = this.photosService.getStaticPhoto(photoName);
    res.sendFile(path);
  }

  @Patch(':id')
  @UseInterceptors(
    FileInterceptor('photo', {
      fileFilter: photoFilter,
      storage: memoryStorage(),
    }),
  )
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() newPhotoFile: Express.Multer.File,
  ) {
    if (!newPhotoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    return this.photosService.update(id, newPhotoFile);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.photosService.remove(id);
  }
}
