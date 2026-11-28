import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { NotificationItem } from '@trader-king/contracts';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket): void {
    const userId = client.handshake.auth?.userId as string | undefined;
    if (userId) {
      void client.join(`user:${userId}`);
    }
    client.emit('connection:status', {
      status: 'CONNECTED',
      timestamp: new Date().toISOString(),
    });
  }

  handleDisconnect(_client: Socket): void {
    // Socket.IO cleans room membership automatically
  }

  @SubscribeMessage('subscribe:user')
  handleSubscribeColon(client: Socket, payload: { userId?: string }): void {
    if (payload?.userId) {
      void client.join(`user:${payload.userId}`);
    }
  }

  @SubscribeMessage('subscribe_user')
  handleSubscribeUnderscore(client: Socket, payload: { userId?: string }): void {
    if (payload?.userId) {
      void client.join(`user:${payload.userId}`);
    }
  }

  emitNotification(userId: string, notification: NotificationItem): void {
    if (!this.server) return;
    this.server.to(`user:${userId}`).emit('notification', notification);
    this.server.to(`user:${userId}`).emit('notification:new', notification);
  }
}
