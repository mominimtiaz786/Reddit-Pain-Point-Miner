import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Idea } from '../models/idea.model';

@Injectable({ providedIn: 'root' })
export class IdeasService {
  private readonly base = environment.apiUrl;

  constructor(private readonly http: HttpClient) {}

  mine(niche: string): Observable<Idea[]> {
    return this.http.post<Idea[]>(`${this.base}/ideas/mine`, { niche });
  }

  getAll(): Observable<Idea[]> {
    return this.http.get<Idea[]>(`${this.base}/ideas`);
  }

  getByUuid(uuid: string): Observable<Idea> {
    return this.http.get<Idea>(`${this.base}/ideas/${uuid}`);
  }

  getBySlug(slug: string): Observable<Idea> {
    return this.http.get<Idea>(`${this.base}/ideas/slug/${slug}`);
  }
}
