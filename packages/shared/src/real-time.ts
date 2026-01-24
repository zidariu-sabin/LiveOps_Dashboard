export enum RealTimeEvent {
  INCIDENT_CREATED = 'INCIDENT_CREATED',
  INCIDENT_UPDATED = 'INCIDENT_UPDATED',
  INCIDENT_DELETED = 'INCIDENT_DELETED',
}

export interface RealTimeMessage<T = any> {
  event: RealTimeEvent;
  payload: T;
}
