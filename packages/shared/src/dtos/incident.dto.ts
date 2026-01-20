import { IncidentSeverity, IncidentStatus } from '../index';

export class CreateIncidentDto {
  title!: string;
  description!: string;
  severity!: IncidentSeverity;
  status?: IncidentStatus; // Defaults to NEW
}

export class UpdateIncidentDto {
  title?: string;
  description?: string;
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  version!: number; // For optimistic concurrency
}
