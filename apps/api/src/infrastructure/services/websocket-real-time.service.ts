import { RealTimeService } from '../../domain/interfaces/real-time.service';
import { RealTimeEvent, RealTimeMessage } from '@liveops/shared';
import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

export class WebSocketRealTimeService implements RealTimeService {
  private wss: WebSocketServer | null = null;

  initialize(server: Server) {
    this.wss = new WebSocketServer({ server });

    this.wss.on('connection', (ws) => {
      console.log('Client connected');

      ws.on('close', () => {
        console.log('Client disconnected');
      });
    });
  }

  notify(event: RealTimeEvent, payload: any): void {
    if (!this.wss) {
      console.warn('WebSocketServer not initialized. Skipping notification.');
      return;
    }

    const message: RealTimeMessage = { event, payload };
    const serializedMessage = JSON.stringify(message);
    
    this.wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(serializedMessage);
      }
    });
  }
}
