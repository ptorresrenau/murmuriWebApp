import {
  BeforeInsert,
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { ConversationRequestStatus } from '../interfaces/conversation-requests-status.controller.enum';

@Entity({ name: 'conversation_requests' })
@Check(`"idUserSender" != "idUserReceiver"`)
export class ConversationRequest {
  @PrimaryGeneratedColumn('uuid')
  idConversationRequest: string;

  @Column('text')
  idUserSender: string;

  @Column('text')
  idUserReceiver: string;

  @CreateDateColumn({ type: 'timestamp' })
  sentAt: Date;

  @Column('timestamp')
  expiresAt: Date;

  @Column('text')
  reqMessage: string;

  @Column({
    type: 'enum',
    enum: ConversationRequestStatus,
    default: ConversationRequestStatus.PENDING,
  })
  reqStatus: string;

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
