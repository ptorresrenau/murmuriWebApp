import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreatePhotoDto } from './dto/create-photo.dto';
import { UpdatePhotoDto } from './dto/update-photo.dto';
import { Repository } from 'typeorm';
import { Photo } from './entities/photo.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { v4 } from 'uuid';
import { join } from 'path';
import { unlinkSync, writeFileSync } from 'node:fs';

@Injectable()
export class PhotosService {
  constructor(
    @InjectRepository(Photo)
    private readonly photoRepository: Repository<Photo>,
  ) {}

  async create(createPhotoDto: CreatePhotoDto, photoFile: Express.Multer.File) {
    const { id_user, position } = createPhotoDto;
    const existingPhoto = await this.photoRepository.findOneBy({
      id_user,
      position,
    });

    if (!existingPhoto) {
      //! COMO LO GUARDO EN LOCAL, GENERO EL UUID AQUÍ Y LA URL NO IMPORTA
      const id_photo = v4();
      const filename = `${id_photo}.${photoFile.mimetype.split('/')[1]}`;
      const uploadPath = join(__dirname, '../../static/photos', filename);
      writeFileSync(uploadPath, photoFile.buffer);
      try {
        const newPhoto = this.photoRepository.create({
          id_photo,
          id_user,
          position,
          url: 'deMomentoBuscamosPorId',
        });

        await this.photoRepository.save(newPhoto);

        return newPhoto.id_photo;
      } catch (error) {
        unlinkSync(uploadPath);
        throw new InternalServerErrorException(error);
      }
    } else throw new BadRequestException('There is already a photo in this position');
  }

  async findUserPhotos(id_user: string) {
    const queryBuilder = this.photoRepository.createQueryBuilder('photos');
    const userPhotos = await queryBuilder.where('id_user =:id_user', { id_user }).getMany();
    return userPhotos;
    // const queryBuilder = this.productRepository.createQueryBuilder('prod')
    //   product = await queryBuilder
    //     .where('UPPER(title) =:title or slug =:slug', {
    //       title: term.toUpperCase(),
    //       slug: term.toLowerCase(),
    //     })
    //     .leftJoinAndSelect('prod.images', 'prodImage')
    //     .getOne()
  }
  findAll() {
    return `This action returns all photos`;
  }

  findOne(id: string) {
    return `This action returns a #${id} photo`;
  }

  update(id: number, updatePhotoDto: UpdatePhotoDto) {
    return `This action updates a #${id} photo`;
  }

  remove(id: number) {
    return `This action removes a #${id} photo`;
  }
}
