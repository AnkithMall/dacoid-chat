import { WebSocketGateway, WebSocketServer, SubscribeMessage } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface ActionMessage {
  msg: string;      // The primary message content
  label?: string;   // Optional: The label for the action button
  [key: string]: any; // Optional: Additional dynamic properties if needed
}

@WebSocketGateway({
  cors: {
    origin: '*', // Replace with your frontend URL
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    credentials: true,
  },
})
export class ChatGateway {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  handleJoinRoom(client: Socket, room: string) {
    console.log(`Client joined room: ${room}`);
    client.join(room); // The client joins a specific room
  }
  
  emitChatbotUpdate(account_id: string, updatedChatbot: any) {
    console.log("Emitting chatbot update event", updatedChatbot);
    this.server.to(`account-${account_id}`).emit("chatbot_updated", { account_id, updatedChatbot });
  }

}
