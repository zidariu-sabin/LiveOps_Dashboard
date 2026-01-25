import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG, AppConfig } from '../config/app-config.token';
import { Runbook, CreateRunbookDto, UpdateRunbookDto } from '@liveops/shared';

@Injectable({
  providedIn: 'root'
})
export class RunbookService {
  private apiUrl: string;

  constructor(
    private http: HttpClient,
    @Inject(APP_CONFIG) private config: AppConfig
  ) {
    this.apiUrl = `${this.config.apiUrl}/runbooks`;
  }

  findAll(search?: string): Observable<Runbook[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    
    return this.http.get<Runbook[]>(this.apiUrl, { params });
  }

  findOne(id: string): Observable<Runbook> {
    return this.http.get<Runbook>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateRunbookDto): Observable<Runbook> {
    return this.http.post<Runbook>(this.apiUrl, dto);
  }

  update(id: string, dto: UpdateRunbookDto): Observable<Runbook> {
    return this.http.patch<Runbook>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
