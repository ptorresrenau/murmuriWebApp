import { SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { MessagesWsService } from './messages-ws.service';
import { Server, Socket } from 'socket.io';
import { NewMessageDto } from './dtos/new-message.dto';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { Message } from '../messages/entities/message.entity';

@WebSocketGateway({ cors: true })
export class MessagesWsGateway {
  @WebSocketServer() wss: Server;

  constructor(
    private readonly messagesWsService: MessagesWsService,
    private readonly jwtService: JwtService,
  ) {}

  async handleConnection(client: Socket) {
    //console.log('Cliente conectado: ', client.id)

    const token = client.handshake.headers.authentication as string;
    let payload: JwtPayload;
    try {
      payload = this.jwtService.verify(token);
      await this.messagesWsService.registerClient(client, payload.id);
    } catch (error) {
      client.disconnect();
      return;
    }

    console.log('Cliente conectado', client.id);
    this.wss.emit('clients-updated', this.messagesWsService.getConnectedClients());
  }

  handleDisconnect(client: Socket) {
    //console.log('Cliente desconectado: ', client.id)
    this.messagesWsService.removeClient(client.id);
  }

  emitNewMessage(message: Message, idUserReceiver: string) {
    const receiverSocketId = this.messagesWsService.getSocketIdByUserId(idUserReceiver);

    console.log('El socketID es: ', receiverSocketId);
    if (receiverSocketId) {
      console.log('LO VOY A ENVIAR');
      this.wss.to(receiverSocketId).emit('new-message', message);
    }
  }

  @SubscribeMessage('message-from-client')
  handleMessageFromClient(client: Socket, payload: NewMessageDto) {
    //Emite solo al cliente
    // client.emit('message-from-server', {
    //   fullname: 'Soy yo',
    //   message: payload.message || 'No hay msg'
    // })

    //Emite a todos menos al cliente
    // client.broadcast.emit('message-from-server', {
    //   fullname: 'Soy yo',
    //   message: payload.message || 'No hay msg'
    // })

    this.wss.emit('message-from-server', {
      fullName: this.messagesWsService.getUserFullName(client.id),
      message: payload.message || 'no message',
    });
  }
}
