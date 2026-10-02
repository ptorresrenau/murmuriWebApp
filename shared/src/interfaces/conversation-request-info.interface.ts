export interface UserReceiverInfo {
  idUserReceiver: string;
  fullName: string;
  photoUrl: string | null;
}

export interface ConversationRequestInfo {
  reqMessage: string;
  sentAt: Date;
  expiresAt: Date;
  userReceiver: UserReceiverInfo;
}
