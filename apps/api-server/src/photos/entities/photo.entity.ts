import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'photos' })
@Unique(['id_user', 'position'])
export class Photo {
  @PrimaryGeneratedColumn('uuid')
  id_photo: string;

  @Column('text')
  id_user: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_user' })
  user: User;

  @Column('int')
  position: number;

  @Column('text')
  url: string;
}
