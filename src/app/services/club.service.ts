import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Club {
  id: number;
  name: string;
  description: string;
  logo?: string;
  presidentId?: number;
  presidentName?: string;
  memberLimit?: number;
  memberCount?: number;
  members?: number[];
}

@Injectable({
  providedIn: 'root'
})
export class ClubService {
  private clubs = new BehaviorSubject<Club[]>([]);

  constructor(private http: HttpClient) {
    this.loadClubs();
  }

  loadClubs() {
    this.http.get<Club[]>('/api/clubs').subscribe(
      clubs => this.clubs.next(clubs)
    );
  }

  getClubs(): Observable<Club[]> {
    return this.clubs.asObservable();
  }

  createClub(name: string, description: string, presidentId: number, executives?: any, memberLimit?: number): Observable<any> {
    return this.http.post('/api/clubs', { name, description, presidentId, executives: executives || {}, memberLimit: memberLimit || null }).pipe(
      tap(() => this.loadClubs())
    );
  }

  createClubRaw(clubData: any): Observable<any> {
    // Simplify payload to only send essential fields that backend expects
    const payload = {
      name: clubData.name,
      description: clubData.description,
      presidentId: clubData.presidentId || null,
      memberLimit: clubData.memberLimit || null
    };
    
    return this.http.post('/api/clubs', payload).pipe(
      tap(() => this.loadClubs())
    );
  }

  joinClub(clubId: number, userId: number): Observable<any> {
    return this.http.post(`/api/clubs/${clubId}/join`, { userId }).pipe(
      tap(() => this.loadClubs())
    );
  }

  leaveClub(clubId: number, userId: number): Observable<any> {
    return this.http.post(`/api/clubs/${clubId}/leave`, { userId }).pipe(
      tap(() => this.loadClubs())
    );
  }
}
