import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CalendarEvent {
  id: number;
  userId: number;
  title: string;
  dateTime: string;
  location?: string;
  sourceId?: string; // For tracking imported events (e.g., 'timetable-import')
}

export interface BulkCalendarEventRequest {
  userId: number;
  events: Array<{
    title: string;
    dateTime: string;
    location?: string;
    sourceId?: string;
  }>;
}

@Injectable({
  providedIn: 'root'
})
export class CalendarService {
  constructor(private http: HttpClient) {}

  getCalendarEvents(userId: number): Observable<CalendarEvent[]> {
    return this.http.get<CalendarEvent[]>(`/api/calendar/${userId}`);
  }

  createCalendarEvent(userId: number, title: string, dateTime: string, location?: string): Observable<any> {
    return this.http.post('/api/calendar', { userId, title, dateTime, location });
  }

  /**
   * Create multiple calendar events in bulk (for timetable imports)
   * @param userId The user ID
   * @param events Array of event objects with title, dateTime, location, and sourceId
   */
  createBulkCalendarEvents(userId: number, events: Array<{ title: string; dateTime: string; location?: string; sourceId?: string }>): Observable<any> {
    return this.http.post('/api/calendar/bulk', { userId, events });
  }

  deleteCalendarEvent(eventId: number): Observable<any> {
    return this.http.delete(`/api/calendar/${eventId}`);
  }
}
