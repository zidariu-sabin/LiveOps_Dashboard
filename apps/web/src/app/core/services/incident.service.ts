import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app-config.token';
import { 
  Incident, 
  CreateIncidentDto, 
  UpdateIncidentDto, 
  AuditLog,
  IncidentStatus,
  IncidentSeverity
} from '@liveops/shared';

export interface IncidentFilters {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

@Injectable({
  providedIn: 'root'
})
export class IncidentService {
  private apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) private config: AppConfig
  ) {
    this.apiUrl = `${this.config.apiUrl}/incidents`;
  }

  findAll(filters: IncidentFilters): Observable<PaginatedResult<Incident>> {
    let params = new HttpParams();
    
    if (filters.status) params = params.set('status', filters.status);
    if (filters.severity) params = params.set('severity', filters.severity);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.page) params = params.set('page', filters.page);
    if (filters.limit) params = params.set('limit', filters.limit);

    return this.http.get<PaginatedResult<Incident>>(this.apiUrl, { params });
  }

  findOne(id: string): Observable<Incident> {
    return this.http.get<Incident>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateIncidentDto): Observable<Incident> {
    return this.http.post<Incident>(this.apiUrl, dto);
  }

  update(id: string, dto: UpdateIncidentDto): Observable<Incident> {
    return this.http.patch<Incident>(`${this.apiUrl}/${id}`, dto);
  }

  close(id: string): Observable<Incident> {
    return this.http.post<Incident>(`${this.apiUrl}/${id}/close`, {});
  }

  getAuditLogs(id: string): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(`${this.apiUrl}/${id}/audit-logs`);
  }

  attachRunbook(incidentId: string, runbookId: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/${incidentId}/runbooks/${runbookId}`, {});
  }

  detachRunbook(incidentId: string, runbookId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${incidentId}/runbooks/${runbookId}`);
  }
}
