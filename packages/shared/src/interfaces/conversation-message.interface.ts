export interface ConversationMessage {
  idMessage: string;
  idConversation: string;
  idUser: string;
  sentAt: Date;
  messageContent: string;
  isRead: boolean;
}
