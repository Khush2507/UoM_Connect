import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService, User } from '../../services/auth.service';
import { EventService, Event } from '../../services/event.service';
import { ClubService } from '../../services/club.service';
import { CommunityService } from '../../services/community.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="p-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100">Welcome, {{ currentUser?.name }}!</h1>
        <p class="text-gray-600 mt-2">Here's a quick overview of what's happening</p>
      </div>

      <!-- Quick Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-lg p-6 shadow-sm border-l-4" style="border-left-color: #A38755;">
          <p class="text-gray-600 text-sm font-medium">Upcoming Events</p>
          <p class="text-3xl font-bold mt-2 text-gray-900 dark:text-gray-100">{{ upcomingEvents }}</p>
        </div>
        <div class="bg-white rounded-lg p-6 shadow-sm border-l-4" style="border-left-color: #0D3058;">
          <p class="text-gray-600 text-sm font-medium">Active Clubs</p>
          <p class="text-3xl font-bold mt-2 text-gray-900 dark:text-gray-100">{{ activeClubs }}</p>
        </div>
        <div class="bg-white rounded-lg p-6 shadow-sm border-l-4" style="border-left-color: #A38755;">
          <p class="text-gray-600 text-sm font-medium">Community Posts</p>
          <p class="text-3xl font-bold mt-2 text-gray-900 dark:text-gray-100">{{ communityPosts }}</p>
        </div>
        <div class="bg-white rounded-lg p-6 shadow-sm border-l-4" style="border-left-color: #0D3058;">
          <p class="text-gray-600 text-sm font-medium">Your Role</p>
          <p class="text-lg font-bold mt-2 capitalize" style="color: #A38755;">{{ currentUser?.role }}</p>
        </div>
      </div>

      <!-- Upcoming Events Section -->
      <div class="bg-white rounded-lg shadow-sm p-6 mb-8">
        <h2 class="text-2xl font-bold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>event</mat-icon>Upcoming Events</h2>
        <div class="space-y-4">
          <div *ngFor="let event of upcomingEventsList | slice:0:3" 
               class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
            <div class="flex justify-between items-start">
              <div>
                <h3 class="font-bold text-gray-900 dark:text-gray-100">{{ event.title }}</h3>
                <p class="text-gray-600 text-sm flex items-center gap-1"><mat-icon class="text-sm">location_on</mat-icon>{{ event.venue }}</p>
                <p class="text-gray-500 text-sm mt-1">{{ event.dateTime | date:'medium' }}</p>
              </div>
              <span class="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                {{ event.registrationCount || 0 }} registered
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div *ngIf="currentUser?.role === 'admin'" 
             (click)="navigateToEvents()"
             class="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-lg transition cursor-pointer">
          <h3 class="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>add</mat-icon>Create Event</h3>
          <p class="text-gray-600 text-sm">Organize and manage university events</p>
        </div>
        <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-lg transition cursor-pointer"
             (click)="navigateToClubs()">
          <h3 class="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>groups</mat-icon>Join Clubs</h3>
          <p class="text-gray-600 text-sm">Explore and join clubs of your interest</p>
        </div>
        <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200 hover:shadow-lg transition cursor-pointer"
             (click)="navigateToCommunity()">
          <h3 class="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>share</mat-icon>Share Updates</h3>
          <p class="text-gray-600 text-sm">Connect with the community</p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class DashboardComponent implements OnInit {
  currentUser: User | null = null;
  upcomingEvents = 0;
  activeClubs = 5;
  communityPosts = 23;
  upcomingEventsList: Event[] = [];

  constructor(
    private authService: AuthService,
    private eventService: EventService,
    private clubService: ClubService,
    private communityService: CommunityService,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
    });

    this.eventService.getEvents().subscribe(events => {
      // Filter out expired events
      this.upcomingEventsList = events.filter(event => !this.isEventExpired(event.dateTime))
        .sort((a, b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime());
      this.upcomingEvents = this.upcomingEventsList.length;
    });

    this.clubService.getClubs().subscribe(clubs => {
      this.activeClubs = clubs.length;
    });

    this.communityService.getPosts().subscribe(posts => {
      this.communityPosts = posts.length;
    });
  }

  isEventExpired(eventDate: string): boolean {
    return new Date(eventDate) < new Date();
  }

  navigateToEvents() {
    this.router.navigate(['/events']);
  }

  navigateToClubs() {
    this.router.navigate(['/clubs']);
  }

  navigateToCommunity() {
    this.router.navigate(['/community']);
  }
}
