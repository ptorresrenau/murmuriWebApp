import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Conversation } from '../../conversations/entities/conversation.entity';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'messages' })
@Index(['idConversation', 'sentAt'])
export class Message {
  @PrimaryGeneratedColumn('uuid')
  idMessage: string;

  @Column('uuid')
  idConversation: string;

  @Column('uuid')
  idUser: string;

  @CreateDateColumn({ type: 'timestamp' })
  sentAt: Date;

  @Column('text')
  messageContent: string;

  @Column({ default: false })
  isRead: boolean;

  @ManyToOne(() => Conversation, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idConversation' })
  conversation: Conversation;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'idUser' })
  user: User;
}
