import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Event {
  id: number;
  title: string;
  description: string;
  venue: string;
  dateTime: string;
  maxCapacity: number;
  posterImage?: string;
  googleFormLink?: string;
  createdBy: number;
  registrationCount?: number;
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private events = new BehaviorSubject<Event[]>([]);

  constructor(private http: HttpClient) {
    this.loadEvents();
  }

  loadEvents() {
    this.http.get<Event[]>('/api/events').subscribe(
      (events) => {
        console.log('Events loaded from backend:', events);
        this.events.next(events);
      },
      (error) => {
        console.error('Failed to load events:', error);
        // Retry after 2 seconds
        setTimeout(() => this.loadEvents(), 2000);
      }
    );
  }

  getEvents(): Observable<Event[]> {
    return this.events.asObservable();
  }

  getEventById(id: number): Observable<Event> {
    return this.http.get<Event>(`/api/events/${id}`);
  }

  createEvent(event: Omit<Event, 'id'>): Observable<any> {
    return this.http.post('/api/events', event).pipe(
      tap(() => this.loadEvents())
    );
  }

  registerForEvent(eventId: number, userId: number): Observable<any> {
    return this.http.post(`/api/events/${eventId}/register/${userId}`, {}).pipe(
      tap(() => this.loadEvents())
    );
  }

  unregisterFromEvent(eventId: number, userId: number): Observable<any> {
    return this.http.delete(`/api/events/${eventId}/register/${userId}`).pipe(
      tap(() => this.loadEvents())
    );
  }

  isUserRegistered(eventId: number, userId: number): Observable<any> {
    return this.http.get(`/api/events/${eventId}/registered/${userId}`);
  }

  getRegistrations(eventId: number): Observable<any[]> {
    return this.http.get<any[]>(`/api/events/${eventId}/registrations`);
  }
}
