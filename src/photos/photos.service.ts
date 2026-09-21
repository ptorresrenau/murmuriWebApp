import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { Repository } from 'typeorm';
import { Photo } from './entities/photo.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 } from 'uuid';
import { join } from 'path';
import { existsSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
    private readonly configService: ConfigService,
  ) {}

  async create(id_user: string, createPhotoDto: CreatePhotoDto, photoFile: Express.Multer.File) {
    console.log(id_user);
    const { position } = createPhotoDto;
    const existingPhoto = await this.photoRepository.findOneBy({
      id_user,
      position,
    });

    if (!existingPhoto) {
      //! COMO LO GUARDO EN LOCAL, GENERO EL UUID AQUÍ Y LA URL NO IMPORTA
      const id_photo = v4();
      const fileExtension = photoFile.mimetype.split('/')[1];
      const filename = `${id_photo}.${fileExtension}`;
      const uploadPath = join(__dirname, '../../static/photos', filename);
      writeFileSync(uploadPath, photoFile.buffer);
      try {
        const newPhoto = this.photoRepository.create({
          id_photo,
          id_user,
          position,
          url: `${this.configService.get('HOST_API')}/photos/${filename}`,
        });
        //const secureUrl = `${this.configService.get('HOST_API')}/files/product/${file.filename}`;
        await this.photoRepository.save(newPhoto);

        return { url: newPhoto.url };
      } catch (error) {
        unlinkSync(uploadPath);
        throw new InternalServerErrorException(error);
      }
    } else throw new BadRequestException('There is already a photo in this position');
  }

  async getStaticPhoto(photoName: string, id_user: string) {
    const path = join(__dirname, '../../static/photos', photoName);
    const id_photo = photoName.split('.')[0];

    try {
      await this.photoRepository.findOneBy({ id_user, id_photo });
    } catch (error) {
      throw new BadRequestException(`The user ${id_user} has no photo with name ${photoName}`);
    }

    if (!existsSync(path)) {
      throw new BadRequestException(`No product found with image ${photoName}`);
    }

    return path;
  }

  async findUserPhotos(id_user: string) {
    const queryBuilder = this.photoRepository.createQueryBuilder('photos');
    const userPhotos = await queryBuilder
      .select(['photos.position', 'photos.id_photo', 'photos.url'])
      .where('id_user =:id_user', { id_user })
      .getRawMany();

    return userPhotos;
  }

  async update(id_user: string, id_photo: string, newPhotoFile: Express.Multer.File) {
    const userPhotos = await this.findUserPhotos(id_user);

    console.log(userPhotos);
    const existingPhotoInUser = userPhotos.some((photo) => photo.photos_id_photo === id_photo);

    if (existingPhotoInUser) {
      const newFileExtension = newPhotoFile.mimetype.split('/')[1];
      const newFilename = `${id_photo}.${newFileExtension}`;

      const staticPath = join(__dirname, '../../static/photos');
      const uploadPath = join(__dirname, '../../static/photos', newFilename);
      writeFileSync(uploadPath, newPhotoFile.buffer);
      try {
        const newPhoto = await this.photoRepository.update(
          { id_photo },
          {
            url: `${this.configService.get('HOST_API')}/photos/${newFilename}`,
          },
        );

        const oldFiles = readdirSync(staticPath).filter(
          (f) => f.startsWith(id_photo) && f !== newFilename,
        );
        oldFiles.forEach((f) => unlinkSync(join(staticPath, f)));

        return await this.photoRepository.findOneBy({ id_photo });
      } catch (error) {
        unlinkSync(uploadPath);
        throw new InternalServerErrorException(error);
      }
    } else {
      throw new BadRequestException('This user has not a photo with this id to be updated');
    }
  }

  async remove(id_user: string, id_photo: string) {
    const userPhotos = await this.findUserPhotos(id_user);

    const existingPhotoInUser = userPhotos.some((photo) => photo.photos_id_photo === id_photo);
    if (existingPhotoInUser) {
      const staticPath = join(__dirname, '../../static/photos');

      try {
        await this.photoRepository.delete({ id_photo });

        const oldFiles = readdirSync(staticPath).filter((f) => f.startsWith(id_photo));
        oldFiles.forEach((f) => unlinkSync(join(staticPath, f)));
        return { response: 'Photo deleted' };
      } catch (error) {
        throw new InternalServerErrorException(error);
      }
    } else {
      throw new BadRequestException('This user has not a photo with this id that can be removed');
    }
  }
}
