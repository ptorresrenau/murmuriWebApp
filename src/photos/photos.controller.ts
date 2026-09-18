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
import { UpdatePhotoDto } from './dto/update-photo.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { photoFilter, photoNamer } from './helpers/index';
import { diskStorage, memoryStorage } from 'multer';
import type { Response } from 'express';

@Controller('photos')
export class PhotosController {
  constructor(private readonly photosService: PhotosService) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      fileFilter: photoFilter,
      storage: memoryStorage(),
    }),
  )
  create(@Body() createPhotoDto: CreatePhotoDto, @UploadedFile() photoFile: Express.Multer.File) {
    if (!photoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    return this.photosService.create(createPhotoDto, photoFile);
  }

  @Get()
  findAll() {
    return this.photosService.findAll();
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

  // @Get('product/:imageName')
  //   findProductImage(@Res() res: Response, @Param('imageName') imageName: string) {
  //     const path = this.filesService.getStaticProductImage(imageName);

  //     res.sendFile(path);
  //   }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePhotoDto: UpdatePhotoDto) {
    return this.photosService.update(+id, updatePhotoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.photosService.remove(+id);
  }
}
