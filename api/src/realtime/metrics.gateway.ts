import { Logger } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.WS_CORS_ORIGIN ?? '*',
  },
  namespace: '/metrics',
})
export class MetricsGateway {
  private readonly logger = new Logger(MetricsGateway.name);

  @WebSocketServer()
  server!: Server;

  publishMetric(payload: Record<string, unknown>): void {
    this.server.emit('metric.created', payload);
  }

  publishAlert(payload: Record<string, unknown>): void {
    this.server.emit('alert.created', payload);
  }

  afterInit(): void {
    this.logger.log('WebSocket gateway initialized at namespace /metrics');
  }
}
