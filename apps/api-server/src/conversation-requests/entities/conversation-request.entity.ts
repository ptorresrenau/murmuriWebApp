import {
  BeforeInsert,
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../auth/entities/user.entity';
import { ConversationRequestStatus } from '../interfaces/conversation-requests-status.enum';
import { REQUEST_EXPIRY_DAYS } from '../../common/constants/api-server.constants';

@Entity({ name: 'conversation_requests' })
@Index(['idUserSender', 'reqStatus'])
@Index(['idUserReceiver', 'reqStatus'])
@Check(`"idUserSender" != "idUserReceiver"`)
export class ConversationRequest {
  @PrimaryGeneratedColumn('uuid')
  idConversationRequest: string;

  @Column('uuid')
  idUserSender: string;

  @Column('uuid')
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
  reqStatus: ConversationRequestStatus;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserSender' })
  sender: User;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUserReceiver' })
  receiver: User;

  @BeforeInsert()
  addExpirationDate() {
    const futureDate = new Date();

    futureDate.setDate(futureDate.getDate() + REQUEST_EXPIRY_DAYS);

    this.expiresAt = futureDate;
  }
}
