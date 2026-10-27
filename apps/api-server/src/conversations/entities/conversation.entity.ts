import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { CONVERSATION_EXPIRY_DAYS } from '../../common/constants/api-server.constants';

@Entity({ name: 'conversations' })
@Unique(['idUserMin', 'idUserMax'])
@Index(['idUserMin'])
@Index(['idUserMax'])
@Check(`"idUserMin" != "idUserMax"`)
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
    futureDate.setDate(futureDate.getDate() + CONVERSATION_EXPIRY_DAYS);
    this.expiresAt = futureDate;
  }
}
