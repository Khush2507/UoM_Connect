import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CalendarService, CalendarEvent } from '../../services/calendar.service';
import { AuthService, User } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8 bg-light-bg dark:bg-dark-bg min-h-screen transition-colors duration-300">
      <!-- Header -->
      <div class="flex justify-between items-center mb-8">
        <div>
          <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">calendar_today</mat-icon>Calendar</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-2">Manage your class schedule and events</p>
        </div>
        <button (click)="toggleAddEvent()"
                class="px-6 py-3 text-white font-semibold rounded-lg transition flex items-center gap-2"
                style="background-color: #A38755;"
                (mouseenter)="onAddButtonHover($event)"
                (mouseleave)="onAddButtonLeave($event)">
          <mat-icon>add</mat-icon>Add Event
        </button>
      </div>

      <!-- Add Event Form -->
      <div *ngIf="showAddEvent" class="bg-white dark:bg-dark-card rounded-lg shadow-sm p-6 mb-8 border border-gray-200 dark:border-dark-border">
        <h2 class="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100">New Calendar Event</h2>
        <form (ngSubmit)="addEvent()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Event Title</label>
            <input type="text" [(ngModel)]="newEvent.title" name="title"
                   placeholder="e.g., Calculus Lecture"
                   class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Location</label>
            <input type="text" [(ngModel)]="newEvent.location" name="location"
                   placeholder="e.g., Room 301"
                   class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Date & Time</label>
            <input type="datetime-local" [(ngModel)]="newEvent.dateTime" name="dateTime"
                   class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600">
          </div>
          <div class="md:col-span-2 flex gap-4">
            <button type="submit" class="px-6 py-2 text-white font-semibold rounded-lg transition"
                    style="background-color: #0D3058;">Add</button>
            <button type="button" (click)="toggleAddEvent()" class="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Calendar Grid -->
      <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 mb-8">
        <!-- Month Navigation -->
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">{{ currentMonth | date:'MMMM yyyy' }}</h2>
          <div class="flex gap-4">
            <button (click)="previousMonth()" class="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              ← Previous
            </button>
            <button (click)="goToToday()" class="px-4 py-2 text-white rounded-lg transition" style="background-color: #A38755;">
              Today
            </button>
            <button (click)="nextMonth()" class="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">
              Next →
            </button>
          </div>
        </div>

        <!-- Day Headers -->
        <div class="grid grid-cols-7 gap-px mb-2">
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Sun</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Mon</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Tue</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Wed</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Thu</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Fri</div>
          <div class="text-center font-bold text-gray-700 dark:text-gray-300 py-3 text-sm">Sat</div>
        </div>

        <!-- Calendar Days Grid -->
        <div class="grid grid-cols-7 gap-px border border-gray-200 dark:border-gray-700">
          <div *ngFor="let day of calendarDays"
               class="min-h-24 p-2 border border-gray-200 dark:border-gray-700"
               [class.bg-gray-50]="!isCurrentMonth(day)"
               [class.dark:bg-gray-800]="!isCurrentMonth(day)"
               [class.bg-white]="isCurrentMonth(day)"
               [class.dark:bg-gray-700]="isCurrentMonth(day)"
               [class.bg-yellow-50]="isToday(day)"
               [ngClass]="{'dark:bg-opacity-20': isToday(day)}">
            
            <!-- Day Number -->
            <div class="font-bold text-sm mb-1"
                 [class.text-gray-400]="!isCurrentMonth(day)"
                 [class.text-gray-900]="isCurrentMonth(day)"
                 [class.dark:text-gray-100]="isCurrentMonth(day)"
                 [style.color]="isToday(day) ? '#A38755' : ''">
              {{ day.getDate() }}
            </div>

            <!-- Events for this day -->
            <div class="space-y-1">
              <div *ngFor="let event of getEventsForDay(day)"
                   class="text-xs px-2 py-1 rounded bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100 truncate cursor-pointer transition hover:opacity-80"
                   [title]="event.title"
                   (click)="selectEvent(event)">
                {{ event.title }}
              </div>
            </div>
      </div>

      <!-- Event Details Modal -->
      <div *ngIf="selectedEvent" class="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4">
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-2xl max-w-md w-full border border-gray-200 dark:border-dark-border p-6">
          <!-- Close Button -->
          <div class="flex justify-between items-start mb-4">
            <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100">{{ selectedEvent.title }}</h2>
            <button (click)="closeEvent()" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl font-bold">
              ✕
            </button>
          </div>

          <!-- Event Details -->
          <div class="space-y-4">
            <!-- Date & Time -->
            <div class="flex items-center gap-3">
              <span class="text-2xl">🕐</span>
              <div>
                <p class="text-sm text-gray-600 dark:text-gray-400">Date & Time</p>
                <p class="font-semibold text-gray-900 dark:text-gray-100">{{ selectedEvent.dateTime | date:'MMMM d, yyyy - h:mm a' }}</p>
              </div>
            </div>

            <!-- Location -->
            <div *ngIf="selectedEvent.location" class="flex items-center gap-3">
              <span class="text-2xl">📍</span>
              <div>
                <p class="text-sm text-gray-600 dark:text-gray-400">Location</p>
                <p class="font-semibold text-gray-900 dark:text-gray-100">{{ selectedEvent.location }}</p>
              </div>
            </div>

            <!-- Calendar Type -->
            <div class="flex items-center gap-3">
              <mat-icon class="text-2xl">date_range</mat-icon>
              <div>
                <p class="text-sm text-gray-600 dark:text-gray-400">Calendar</p>
                <p class="font-semibold text-gray-900 dark:text-gray-100">Class Schedule</p>
              </div>
            </div>
          </div>

          <!-- Close Button -->
          <button (click)="closeEvent()" class="w-full mt-6 px-4 py-2 text-white font-semibold rounded-lg transition" style="background-color: #0D3058;">
            Close
          </button>
        </div>
      </div>

    </div>
  `,
  styles: []
})
export class CalendarComponent implements OnInit {
  calendarEvents: CalendarEvent[] = [];
  currentUser: User | null = null;
  showAddEvent = false;
  currentMonth: Date = new Date();
  calendarDays: Date[] = [];
  selectedEvent: CalendarEvent | null = null;

  newEvent = {
    title: '',
    dateTime: '',
    location: ''
  };

  constructor(
    private calendarService: CalendarService,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.generateCalendarDays();
  }

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.calendarService.getCalendarEvents(user.id).subscribe(events => {
          this.calendarEvents = events;
        });
      }
    });
  }

  generateCalendarDays() {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    
    // Get first day of the month and number of days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    this.calendarDays = [];
    
    // Add padding from previous month
    const previousMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      this.calendarDays.push(new Date(year, month - 1, previousMonthLastDay - i));
    }
    
    // Add days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      this.calendarDays.push(new Date(year, month, i));
    }
    
    // Add padding from next month
    const remainingDays = 42 - this.calendarDays.length; // 6 weeks * 7 days
    for (let i = 1; i <= remainingDays; i++) {
      this.calendarDays.push(new Date(year, month + 1, i));
    }
  }

  isCurrentMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth.getMonth() && 
           date.getFullYear() === this.currentMonth.getFullYear();
  }

  isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() && 
           date.getMonth() === today.getMonth() && 
           date.getFullYear() === today.getFullYear();
  }

  getEventsForDay(date: Date): CalendarEvent[] {
    return this.calendarEvents.filter(event => {
      const eventDate = new Date(event.dateTime);
      return eventDate.getDate() === date.getDate() && 
             eventDate.getMonth() === date.getMonth() && 
             eventDate.getFullYear() === date.getFullYear();
    });
  }

  previousMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1);
    this.generateCalendarDays();
  }

  nextMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1);
    this.generateCalendarDays();
  }

  goToToday() {
    this.currentMonth = new Date();
    this.generateCalendarDays();
  }

  toggleAddEvent() {
    this.showAddEvent = !this.showAddEvent;
  }

  addEvent() {
    if (!this.newEvent.title || !this.newEvent.dateTime) {
      this.toastService.warning('Please fill in title and date/time');
      return;
    }

    if (!this.currentUser) return;

    this.calendarService.createCalendarEvent(
      this.currentUser.id,
      this.newEvent.title,
      this.newEvent.dateTime,
      this.newEvent.location
    ).subscribe({
      next: () => {
        this.toastService.success('Event added to calendar');
        this.newEvent = { title: '', dateTime: '', location: '' };
        this.showAddEvent = false;
        if (this.currentUser) {
          this.calendarService.getCalendarEvents(this.currentUser.id).subscribe(events => {
            this.calendarEvents = events;
            this.generateCalendarDays();
          });
        }
      },
      error: () => {
        this.toastService.error('Failed to add event');
      }
    });
  }

  onAddButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#8b6f47';
  }

  onAddButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#A38755';
  }

  selectEvent(event: CalendarEvent) {
    this.selectedEvent = event;
  }

  closeEvent() {
    this.selectedEvent = null;
  }
}
