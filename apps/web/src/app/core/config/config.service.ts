import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpBackend } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { AppConfig } from './app-config.token';

@Injectable({
  providedIn: 'root',
})
export class ConfigService {
  private config: AppConfig | null = null;
  private http: HttpClient;

  constructor(handler: HttpBackend) {
    this.http = new HttpClient(handler);
  }

  async loadConfig(): Promise<void> {
    try {
      // In development/production, this file is generated/served from /config.json
      this.config = await lastValueFrom(this.http.get<AppConfig>('/config.json'));
    } catch (error) {
      console.error('Failed to load application configuration', error);
      // Fallback or re-throw depending on criticality
      throw error;
    }
  }

  getConfig(): AppConfig {
    if (!this.config) {
      throw new Error('Config has not been loaded');
    }
    return this.config;
  }
}
