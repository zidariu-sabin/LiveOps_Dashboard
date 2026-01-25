import { Injectable, Inject, OnDestroy } from '@angular/core';
import { Subject, Observable, timer, Subscription } from 'rxjs';
import { retryWhen, delayWhen, tap } from 'rxjs/operators';
import { RealTimeEvent, RealTimeMessage } from '@liveops/shared';
import { APP_CONFIG, AppConfig } from '../config/app-config.token';

@Injectable({
  providedIn: 'root'
})
export class RealTimeService implements OnDestroy {
  private socket: WebSocket | null = null;
  private messageSubject = new Subject<RealTimeMessage>();
  private reconnectSubscription: Subscription | null = null;
  private isConnected = false;

  public events$ = this.messageSubject.asObservable();

  constructor(@Inject(APP_CONFIG) private config: AppConfig) {
    this.connect();
  }

  private connect() {
    // Convert http(s) to ws(s)
    const wsUrl = this.config.apiUrl.replace(/^http/, 'ws').replace(/\/api$/, '');
    
    console.log(`[RealTime] Connecting to ${wsUrl}`);
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.log('[RealTime] Connected');
      this.isConnected = true;
      if (this.reconnectSubscription) {
        this.reconnectSubscription.unsubscribe();
        this.reconnectSubscription = null;
      }
    };

    this.socket.onmessage = (event) => {
      try {
        const message: RealTimeMessage = JSON.parse(event.data);
        this.messageSubject.next(message);
      } catch (err) {
        console.error('[RealTime] Failed to parse message', err);
      }
    };

    this.socket.onclose = () => {
      console.log('[RealTime] Disconnected');
      this.isConnected = false;
      this.scheduleReconnect();
    };

    this.socket.onerror = (err) => {
      console.error('[RealTime] Error', err);
      // onerror usually precedes onclose, so reconnection will be handled there
    };
  }

  private scheduleReconnect() {
    if (this.reconnectSubscription) return;

    this.reconnectSubscription = timer(5000).subscribe(() => {
        console.log('[RealTime] Attempting reconnect...');
        this.connect();
    });
  }

  ngOnDestroy() {
    if (this.socket) {
      this.socket.close();
    }
    if (this.reconnectSubscription) {
      this.reconnectSubscription.unsubscribe();
    }
  }
}
