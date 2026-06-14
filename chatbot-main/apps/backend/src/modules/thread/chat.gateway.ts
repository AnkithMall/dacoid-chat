import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface ActionMessage {
  msg: string; // The primary message content
  label?: string; // Optional: The label for the action button
  [key: string]: any; // Optional: Additional dynamic properties if needed
}

@WebSocketGateway({
  cors: {
    origin: '*', // Replace with your frontend URL
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    //credentials: true,
  },
})
export class ChatGateway {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
    client.request.headers['Access-Control-Allow-Origin'] = '*';
    client.request.headers['Access-Control-Allow-Credentials'] = 'true';
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join')
  handleJoinRoom(client: Socket, room: string) {
    console.log(`Client joined room: ${room}`);
    client.join(room); // The client joins a specific room
  }

  emitLeadMessage(
    thread_id: string,
    message: { content: string; role: string }
  ) {
    console.log('emitted lead-msg');

    this.server.to(`thread-${thread_id}`).emit('lead_msg', {
      thread_id,
      message,
    });
  }
  emitSystemMessage(
    thread_id: string,
    message: { content: string; role: string },
    data: {}
  ) {
    console.log('emitted system-msg');

    this.server.to(`thread-${thread_id}`).emit('system_msg', {
      thread_id,
      message,
      data,
    });
  }

  emitAgentMessage(
    thread_id: string,
    message: { content: string; role: string }
  ) {
    this.server.to(`thread-${thread_id}`).emit('agent_msg', {
      thread_id,
      message,
    });
  }

  emitThreadMessage(
    thread_id: string,
    message: {
      content: string;
      role: string;
      input_tokens?: number;
      output_tokens?: number;
      total_tokens?: number;
    }
  ) {
    console.log('emitted lead-msg');

    this.server.to(`thread-${thread_id}`).emit('chat_msg', {
      thread_id,
      message,
    });
  }

  emitThreadCreation(thread) {
    this.server.emit('new_thread', thread);
  }

  emitToolResult(thread: string, tool_name: string, data: any) {
    console.log('tool result emitted');
    this.server.emit('tool_submit', { thread, tool_name, data });
  }
  emitActions(thread: string, action_type: string, msg: ActionMessage) {
    console.log('action emitted');
    this.server.emit('action', { thread, action_type, msg });
  }

  emitPreDefinedMsg(
    thread_id: string,
    message: { content: string; role: string }
  ) {
    console.log('emitPreDefinedMSg called!: ', message);
    this.server.to(`thread-${thread_id}`).emit('predefined_msg', {
      thread_id,
      message,
    });
  }
}
