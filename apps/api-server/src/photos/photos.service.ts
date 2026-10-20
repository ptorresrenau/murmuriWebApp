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
import { PhotoResponse } from '@murmuriWebApp/shared';

@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
    private readonly configService: ConfigService,
  ) {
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

  async create(
    id_user: string,
    createPhotoDto: CreatePhotoDto,
    photoFile: Express.Multer.File,
  ): Promise<PhotoResponse> {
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
      return {
        position: newPhoto.position,
        url: newPhoto.url,
      };
    } catch (error) {
      await cloudinary.uploader.destroy(idPhoto).catch(() => {});
      throw new InternalServerErrorException('Error saving photo');
    }
  }

  async findUserPhotos(id_user: string): Promise<PhotoResponse[]> {
    const queryBuilder = this.photoRepository.createQueryBuilder('photos');
    const userPhotos = await queryBuilder
      .select(['photos.position', 'photos.url'])
      .where('photos.id_user =:id_user', { id_user })
      .getRawMany();

    return userPhotos.map((photo) => ({ position: photo.position, url: photo.url }));
  }

  async update(
    id_user: string,
    position: number,
    newPhotoFile: Express.Multer.File,
  ): Promise<PhotoResponse> {
    const existingPhotoInUser = await this.photoRepository.findOneBy({ id_user, position });

    if (existingPhotoInUser) {
      const id_photo = existingPhotoInUser.id_photo;

      let newUrl: string;
      try {
        const response = await this.uploadFromBuffer(newPhotoFile.buffer, id_photo);
        newUrl = response.secure_url;
      } catch (error) {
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
        await cloudinary.uploader.destroy(id_photo).catch(() => {});
        throw new InternalServerErrorException('Error updating photo');
      }

      return { position: existingPhotoInUser.position, url: existingPhotoInUser.url };
    } else {
      return await this.create(id_user, { position }, newPhotoFile);
    }
  }

  async remove(id_user: string, id_photo: string): Promise<void> {
    const existingPhotoInUser = await this.photoRepository.findOne({
      where: [{ id_user }, { id_photo }],
    });

    if (!existingPhotoInUser) throw new NotFoundException('Photo not found');

    await cloudinary.uploader.destroy(id_photo);

    await this.photoRepository.remove(existingPhotoInUser);
  }
}
