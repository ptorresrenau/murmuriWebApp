import {
  BeforeInsert,
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'conversation_requests' })
@Check(`"idUserSender" != "idUserReceiver"`)
export class ConversationRequest {
  @PrimaryColumn('text')
  idUserSender: string;

  @PrimaryColumn('text')
  idUserReceiver: string;

  @CreateDateColumn({ type: 'timestamp' })
  sentAt: Date;

  @Column('timestamp')
  expiresAt: Date;

  @Column('text')
  reqMessage: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserSender' })
  sender: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserReceiver' })
  receiver: User;

  @BeforeInsert()
  addExpirationDate() {
    const actualDate = this.sentAt || new Date();
    const futureDate = new Date(actualDate);

    futureDate.setDate(futureDate.getDate() + 5);

    this.expiresAt = futureDate;
  }
}
