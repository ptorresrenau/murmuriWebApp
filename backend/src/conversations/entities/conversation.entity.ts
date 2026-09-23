import {
  BeforeInsert,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { Message } from '../../messages/entities/message.entity';

@Entity({ name: 'conversations' })
@Unique(['idUserMin', 'idUserMax'])
export class Conversation {
  @PrimaryGeneratedColumn('uuid')
  idConversation: string;

  @Column('uuid')
  idUserMin: string;

  @Column('uuid')
  idUserMax: string;

  @Column('timestamp')
  expiresAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserMin' })
  userMin: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserMax' })
  userMax: User;

  @BeforeInsert()
  orderUsers() {
    if (this.idUserMax.localeCompare(this.idUserMin) < 1) {
      const temp = this.idUserMax;
      this.idUserMax = this.idUserMin;
      this.idUserMin = temp;
    }
  }

  @BeforeInsert()
  addExpirationDate() {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 5);
    this.expiresAt = futureDate;
  }
}
