import { BeforeInsert, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'interests' })
export class Interest {
  @PrimaryColumn('uuid')
  id_user: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id_user' })
  user: User;

  @PrimaryColumn({ type: 'varchar', length: 50 })
  interest: string;

  @BeforeInsert()
  normalizeInterest() {
    this.interest = this.interest.toLocaleLowerCase().trim();
  }
}
