import { BeforeInsert, Check, Column, CreateDateColumn, Entity, PrimaryColumn } from 'typeorm';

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

  @BeforeInsert()
  addExpirationDate() {
    const actualDate = this.sentAt || new Date();
    const futureDate = new Date(actualDate);

    futureDate.setDate(futureDate.getDate() + 5);

    this.expiresAt = futureDate;
  }
}
