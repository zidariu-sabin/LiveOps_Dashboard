import { RealTimeEvent } from '@liveops/shared';

export interface RealTimeService {
  notify(event: RealTimeEvent, payload: any): void;
}
