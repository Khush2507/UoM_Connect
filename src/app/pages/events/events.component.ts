import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { EventService, Event } from '../../services/event.service';
import { CalendarService } from '../../services/calendar.service';
import { AuthService, User } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">event</mat-icon>Events</h1>
          <p class="text-gray-600 mt-2">Discover and manage university events</p>
        </div>
        <button *ngIf="currentUser?.role === 'admin'" 
                (click)="toggleCreateForm()"
                class="px-6 py-3 text-white font-semibold rounded-lg transition flex items-center gap-2"
                style="background-color: #A38755;"
                (mouseenter)="onCreateEventHover($event)"
                (mouseleave)="onCreateEventLeave($event)">
          <mat-icon>add</mat-icon>Create Event
        </button>
      </div>

      <!-- Create Event Form -->
      <div *ngIf="showCreateForm && currentUser?.role === 'admin'" 
           class="bg-white rounded-lg shadow-sm p-6 mb-8 border border-gray-200">
        <h2 class="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">New Event</h2>
        <form (ngSubmit)="createEvent()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Title</label>
            <input type="text" [(ngModel)]="newEvent.title" name="title" 
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Venue</label>
            <input type="text" [(ngModel)]="newEvent.venue" name="venue"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea [(ngModel)]="newEvent.description" name="description" rows="3"
                      class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Date & Time</label>
            <input type="datetime-local" [(ngModel)]="newEvent.dateTime" name="dateTime"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Max Capacity</label>
            <input type="number" [(ngModel)]="newEvent.maxCapacity" name="maxCapacity"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div class="md:col-span-2 flex gap-4">
            <button type="submit" class="px-6 py-2 text-white font-semibold rounded-lg"
                    style="background-color: #0D3058;">Create</button>
            <button type="button" (click)="toggleCreateForm()" class="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Events List -->
      <div class="space-y-4">
        <div *ngFor="let event of events" 
             [class.opacity-60]="isEventExpired(event.dateTime)"
             class="bg-white rounded-lg shadow-sm hover:shadow-lg transition border border-gray-200 p-6">
          <div class="flex justify-between items-start">
            <div class="flex-1">
              <div class="flex items-center gap-3">
                <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100">{{ event.title }}</h3>
                <span *ngIf="isEventExpired(event.dateTime)" 
                      class="px-3 py-1 bg-red-100 text-red-800 font-semibold text-sm rounded-full">
                  Expired
                </span>
              </div>
              <p class="text-gray-600 mt-1">{{ event.description }}</p>
              <div class="flex gap-6 mt-4 text-sm text-gray-600">
                <span class="flex items-center gap-1"><mat-icon class="text-sm">location_on</mat-icon>{{ event.venue }}</span>
                <span class="flex items-center gap-1"><mat-icon class="text-sm">schedule</mat-icon>{{ event.dateTime | date:'medium' }}</span>
                <span class="flex items-center gap-1"><mat-icon class="text-sm">people</mat-icon>{{ event.registrationCount || 0 }}/{{ event.maxCapacity }} registered</span>
              </div>
            </div>
            <div class="flex flex-col gap-2 ml-4">
              <button *ngIf="isRegisteredMap.get(event.id) === true && !isEventExpired(event.dateTime)"
                      (click)="unregisterEvent(event.id)"
                      class="px-4 py-2 text-white font-semibold rounded-lg transition flex items-center justify-center gap-1"
                      style="background-color: #dc2626;"
                      (mouseenter)="onUnregisterButtonHover($event)"
                      (mouseleave)="onUnregisterButtonLeave($event)">
                <mat-icon class="text-lg">person_remove</mat-icon>Unregister
              </button>
              <button *ngIf="isRegisteredMap.get(event.id) === false && !isEventExpired(event.dateTime)"
                      (click)="registerEvent(event.id)"
                      class="px-4 py-2 text-white font-semibold rounded-lg transition flex items-center justify-center gap-1"
                      style="background-color: #A38755;"
                      (mouseenter)="onRegisterButtonHover($event)"
                      (mouseleave)="onRegisterButtonLeave($event)">
                <mat-icon class="text-lg">app_registration</mat-icon>Register
              </button>
              <button *ngIf="isEventExpired(event.dateTime)"
                      disabled
                      class="px-4 py-2 text-gray-400 font-semibold rounded-lg bg-gray-200 cursor-not-allowed flex items-center justify-center gap-1">
                <mat-icon class="text-lg">lock</mat-icon>Event Ended
              </button>
              <button (click)="addCalendarEvent(event)"
                      *ngIf="!isEventExpired(event.dateTime)"
                      class="px-4 py-2 text-white font-semibold rounded-lg transition flex items-center justify-center gap-1"
                      style="background-color: #6b7280;"
                      (mouseenter)="onCalendarButtonHover($event)"
                      (mouseleave)="onCalendarButtonLeave($event)">
                <mat-icon class="text-lg">event</mat-icon>Add to Calendar
              </button>
            </div>
          </div>
        </div>
      </div>

      <div *ngIf="events.length === 0" class="text-center py-12">
        <p class="text-gray-600 text-lg">No events yet. Check back soon!</p>
      </div>
    </div>
  `,
  styles: []
})
export class EventsComponent implements OnInit {
  events: Event[] = [];
  currentUser: User | null = null;
  showCreateForm = false;
  isRegisteredMap: Map<number, boolean> = new Map();
  userCalendarEvents: Map<string, number> = new Map(); // Maps eventId to calendarEventId
  newEvent: any = {
    title: '',
    description: '',
    venue: '',
    dateTime: '',
    maxCapacity: 100
  };

  constructor(
    private eventService: EventService,
    private calendarService: CalendarService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.eventService.getEvents().subscribe(events => {
      console.log('Events received in component:', events);
      // Sort events by date (newest to oldest)
      this.events = events.sort((a, b) => {
        return new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime();
      });
      // Check registration status for each event if user is logged in
      if (this.currentUser) {
        this.events.forEach(event => {
          this.checkRegistrationStatus(event.id);
        });
      }
    });
    this.authService.getCurrentUser().subscribe(user => {
      console.log('Current user:', user);
      this.currentUser = user;
      if (user) {
        // Load calendar events for the user
        this.calendarService.getCalendarEvents(user.id).subscribe(calendarEvents => {
          console.log('Calendar events loaded:', calendarEvents);
          calendarEvents.forEach(calEvent => {
            this.userCalendarEvents.set(calEvent.title, calEvent.id);
          });
        });
        // Check registration status for each event
        this.events.forEach(event => {
          this.checkRegistrationStatus(event.id);
        });
      }
    });
  }

  checkRegistrationStatus(eventId: number) {
    if (!this.currentUser) return;
    this.eventService.isUserRegistered(eventId, this.currentUser.id).subscribe(
      (res) => {
        this.isRegisteredMap.set(eventId, res.isRegistered);
      },
      (error) => {
        console.error('Error checking registration status:', error);
        this.isRegisteredMap.set(eventId, false);
      }
    );
  }

  toggleCreateForm() {
    this.showCreateForm = !this.showCreateForm;
  }

  createEvent() {
    if (!this.newEvent.title || !this.newEvent.venue || !this.newEvent.dateTime) {
      this.toastService.warning('Please fill in all required fields');
      return;
    }

    this.eventService.createEvent({
      ...this.newEvent,
      createdBy: this.currentUser?.id || 1
    }).subscribe({
      next: () => {
        this.toastService.success('Event created successfully');
        this.showCreateForm = false;
        this.newEvent = { title: '', description: '', venue: '', dateTime: '', maxCapacity: 100 };
      },
      error: () => {
        this.toastService.error('Failed to create event');
      }
    });
  }

  registerEvent(eventId: number) {
    if (!this.currentUser) return;
    
    this.eventService.registerForEvent(eventId, this.currentUser.id).subscribe({
      next: () => {
        // Update registration status
        this.isRegisteredMap.set(eventId, true);
        
        // Find the event to get its details for calendar
        const event = this.events.find(e => e.id === eventId);
        if (event) {
          // Add to calendar automatically
          this.calendarService.createCalendarEvent(
            this.currentUser!.id,
            event.title,
            event.dateTime,
            event.venue
          ).subscribe({
            next: (result) => {
              this.userCalendarEvents.set(event.title, result.id);
              this.toastService.success('Registered for event and added to calendar');
            },
            error: () => {
              this.toastService.success('Registered for event');
            }
          });
        }
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Failed to register');
      }
    });
  }

  unregisterEvent(eventId: number) {
    if (!this.currentUser) return;
    
    this.eventService.unregisterFromEvent(eventId, this.currentUser.id).subscribe({
      next: () => {
        // Update registration status
        this.isRegisteredMap.set(eventId, false);
        
        // Find the event to remove from calendar
        const event = this.events.find(e => e.id === eventId);
        if (event && this.userCalendarEvents.has(event.title)) {
          const calendarEventId = this.userCalendarEvents.get(event.title)!;
          this.calendarService.deleteCalendarEvent(calendarEventId).subscribe({
            next: () => {
              this.userCalendarEvents.delete(event.title);
              this.toastService.success('Unregistered from event and removed from calendar');
            },
            error: () => {
              this.toastService.success('Unregistered from event');
            }
          });
        } else {
          this.toastService.success('Unregistered from event');
        }
      },
      error: (error) => {
        this.toastService.error(error.error?.message || 'Failed to unregister');
      }
    });
  }

  addCalendarEvent(event: Event) {
    if (!this.currentUser) {
      this.toastService.warning('Please log in to add events to calendar');
      return;
    }

    // Check if already added to calendar
    if (this.userCalendarEvents.has(event.title)) {
      this.toastService.warning('Event already in your calendar');
      return;
    }

    this.calendarService.createCalendarEvent(
      this.currentUser.id,
      event.title,
      event.dateTime,
      event.venue
    ).subscribe({
      next: (result) => {
        this.userCalendarEvents.set(event.title, result.id);
        this.toastService.success('Event added to calendar');
      },
      error: () => {
        this.toastService.error('Failed to add event to calendar');
      }
    });
  }

  onCreateEventHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#8b6f47';
  }

  onCreateEventLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#A38755';
  }

  onRegisterButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#8b6f47';
  }

  onRegisterButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#A38755';
  }

  onUnregisterButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#b91c1c';
  }

  onUnregisterButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#dc2626';
  }

  onCalendarButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#4b5563';
  }

  onCalendarButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#6b7280';
  }

  isEventExpired(eventDate: string): boolean {
    return new Date(eventDate) < new Date();
  }
}
