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
} from '@nestjs/common';
import { PhotosService } from './photos.service';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { UpdatePhotoDto } from './dto/update-photo.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { photoFilter, photoNamer } from './helpers/index';
import { diskStorage, memoryStorage } from 'multer';
import { ConfigService } from '@nestjs/config';

@Controller('photos')
export class PhotosController {
  constructor(
    private readonly photosService: PhotosService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  @UseInterceptors(
    FileInterceptor('photo', {
      fileFilter: photoFilter,
      storage: memoryStorage(),
    }),
  )
  async create(
    @Body() createPhotoDto: CreatePhotoDto,
    @UploadedFile() photoFile: Express.Multer.File,
  ) {
    if (!photoFile) {
      throw new BadRequestException('Make sure that the photo is an image');
    }
    const id_photo = await this.photosService.create(createPhotoDto, photoFile);

    const secureUrl = `${this.configService.get('HOST_API')}/photos/${id_photo}`;
    return {
      secureUrl: secureUrl,
    };
  }

  @Get()
  findAll() {
    return this.photosService.findAll();
  }

  @Get(':id_user')
  findUserPhotos(@Param('id_user', ParseUUIDPipe) id: string) {
    return this.photosService.findUserPhotos(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePhotoDto: UpdatePhotoDto) {
    return this.photosService.update(+id, updatePhotoDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.photosService.remove(+id);
  }
}
