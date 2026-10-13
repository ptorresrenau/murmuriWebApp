import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { Repository } from 'typeorm';
import { Photo } from './entities/photo.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 } from 'uuid';
import { join } from 'path';
import { existsSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse, UploadApiErrorResponse } from 'cloudinary';

@Injectable()
export class PhotosService {
  private readonly logger = new Logger(PhotosService.name);

  constructor(
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
    private readonly configService: ConfigService,
  ) {
    const secret = configService.get('CLOUDINARY_API_SECRET');
    console.log('Secret loaded:', !!secret);
    cloudinary.config({
      cloud_name: configService.get('CLOUDINARY_CLOUD_NAME'),
      api_key: configService.get('CLOUDINARY_API_KEY'),
      api_secret: configService.get('CLOUDINARY_API_SECRET'),
    });
  }

  private uploadFromBuffer(buffer: Buffer, publicId: string): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { public_id: publicId, overwrite: true },
          (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
            if (error) reject(error);
            else resolve(result!);
          },
        )
        .end(buffer);
    });
  }

  async create(id_user: string, createPhotoDto: CreatePhotoDto, photoFile: Express.Multer.File) {
    const { position } = createPhotoDto;
    const existingPhoto = await this.photoRepository.findOneBy({
      id_user,
      position,
    });

    if (existingPhoto) {
      throw new BadRequestException('There is already a photo in this position');
    }

    const idPhoto = v4();
    let url: string;
    try {
      const result = await this.uploadFromBuffer(photoFile.buffer, idPhoto);
      url = result.secure_url;
    } catch (error) {
      this.logger.error(`Cloudinary upload failed for user ${id_user}`, error);
      throw new InternalServerErrorException('Error uploading photo');
    }

    try {
      const newPhoto = this.photoRepository.create({
        id_photo: idPhoto,
        id_user,
        position,
        url,
      });
      await this.photoRepository.save(newPhoto);
      return { url: newPhoto.url };
    } catch (error) {
      this.logger.error(`DB save failed for photo ${idPhoto}`, error);
      // Intentar borrar de Cloudinary para no dejar huérfanos
      await cloudinary.uploader.destroy(idPhoto).catch(() => {});
      throw new InternalServerErrorException('Error saving photo');
    }
  }

  async getStaticPhoto(photoName: string) {
    const path = join(__dirname, '../../static/photos', photoName);
    const id_photo = photoName.split('.')[0];

    const photo = await this.photoRepository.findOneBy({ id_photo });
    if (!photo) throw new NotFoundException(`The user has no photo ${photoName}`);

    if (!existsSync(path)) throw new NotFoundException('Photo file not found');

    return { path, mimeType: `image/${photoName.split('.')[1]}` };
  }

  async findUserPhotos(id_user: string) {
    const queryBuilder = this.photoRepository.createQueryBuilder('photos');
    const userPhotos = await queryBuilder
      .select(['photos.position', 'photos.id_photo', 'photos.url'])
      .where('id_user =:id_user', { id_user })
      .getRawMany();

    return userPhotos;
  }

  async update(id_user: string, position: number, newPhotoFile: Express.Multer.File) {
    const existingPhotoInUser = await this.photoRepository.findOneBy({ id_user, position });

    if (existingPhotoInUser) {
      const id_photo = existingPhotoInUser.id_photo;

      let newUrl: string;
      try {
        const response = await this.uploadFromBuffer(newPhotoFile.buffer, id_photo);
        newUrl = response.secure_url;
      } catch (error) {
        this.logger.error(`Cloudinary updating failed for user ${id_user}`, error);
        throw new InternalServerErrorException('Error updating photo');
      }

      try {
        await this.photoRepository.update(
          {
            id_photo,
          },
          { url: newUrl },
        );
      } catch (error) {
        this.logger.error(`DB save updating photo ${id_photo}`, error);
        // Intentar borrar de Cloudinary para no dejar huérfanos
        await cloudinary.uploader.destroy(id_photo).catch(() => {});
        throw new InternalServerErrorException('Error updating photo');
      }

      return existingPhotoInUser;
    } else {
      return await this.create(id_user, { position }, newPhotoFile);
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
