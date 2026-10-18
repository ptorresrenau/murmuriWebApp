export interface ConversationInfo {
  idConversation: string;
  expiresAt: Date;
  otherUser: {
    id_user: string;
    fullName: string;
    photoUrl: string | null;
  };
}
