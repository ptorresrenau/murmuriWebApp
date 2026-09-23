import {
  BeforeInsert,
  BeforeUpdate,
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from '../../products/entities';
import { Photo } from '../../photos/entities/photo.entity';
import { Interest } from '../../interests/entities/interest.entity';
import { ConversationRequest } from '../../conversation-requests/entities/conversation-request.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id_user: string;

  @Column('text', {
    unique: true,
  })
  email: string;

  @Column('text', {
    select: false,
  })
  password: string;

  @Column('text')
  fullName: string;

  @Column('boolean', {
    default: true,
  })
  isActive: boolean;

  @Column('text', {
    default: 'user',
  })
  role: string;

  @Column('text', { nullable: true })
  audio: string;

  @OneToMany(() => Product, (product) => product.user)
  product: Product;

  @OneToMany(() => Photo, (photo) => photo.user)
  photo: Photo[];

  @OneToMany(() => Interest, (interest) => interest.user)
  interest: Interest[];

  @OneToMany(() => ConversationRequest, (request) => request.sender)
  sentRequests: ConversationRequest[];

  @OneToMany(() => ConversationRequest, (request) => request.receiver)
  receivedRequests: ConversationRequest[];

  @BeforeInsert()
  checkFieldsBeforeInsert() {
    this.email = this.email.toLocaleLowerCase().trim();
  }

  @BeforeUpdate()
  checkFieldsBeforeUpdate() {
    this.checkFieldsBeforeInsert();
  }
}
