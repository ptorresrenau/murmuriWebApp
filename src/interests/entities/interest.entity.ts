import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'interests' })
@Unique(['id_user', 'interest'])
export class Interest {
  @PrimaryColumn('text')
  id_user: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_user' })
  user: User;

  @PrimaryColumn('text')
  interest: string;
}
