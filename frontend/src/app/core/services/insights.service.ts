import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { InsightResponse } from '../models/insight.model';

@Injectable({ providedIn: 'root' })
export class InsightsService {
  private readonly base = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  getDeepDive(uuid: string): Observable<InsightResponse> {
    return this.http.get<InsightResponse>(`${this.base}/ideas/${uuid}/deep-dive`);
  }

  getCompetitors(uuid: string): Observable<InsightResponse> {
    return this.http.get<InsightResponse>(`${this.base}/ideas/${uuid}/competitors`);
  }

  getBuildPlan(uuid: string): Observable<InsightResponse> {
    return this.http.get<InsightResponse>(`${this.base}/ideas/${uuid}/build-plan`);
  }
}
