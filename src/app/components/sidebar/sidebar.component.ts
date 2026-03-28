import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { ChatbotComponent } from '../chatbot/chatbot.component';

interface NavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, ChatbotComponent, MatIconModule],
  template: `
    <aside class="w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border shadow-sm overflow-y-auto transition-colors duration-300">
      <nav class="p-4 space-y-2">
        <a *ngFor="let item of navItems" 
           [routerLink]="item.route"
           routerLinkActive="active"
           [routerLinkActiveOptions]="{exact: true}"
           class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition">
          <mat-icon>{{ item.icon }}</mat-icon>
          <span class="font-medium">{{ item.label }}</span>
        </a>
      </nav>

      <!-- Chatbot Toggle at bottom -->
      <div class="absolute bottom-6 left-6">
        <button (click)="openChatbot()"
                class="p-4 rounded-full transition flex items-center justify-center hover:shadow-lg"
                style="background-color: white; border: 2px solid #A38755;"
                (mouseenter)="onChatbotHover($event)"
                (mouseleave)="onChatbotLeave($event)"
                title="Kyoto Milli Chatbot">
          <img src="assets/Kyoto2.png" alt="Chat" class="w-14 h-14 object-contain">
        </button>
      </div>
    </aside>

    <!-- Chatbot Component -->
    <app-chatbot #chatbot></app-chatbot>
  `,
  styles: [`
    .active {
      background-color: #f3f4f6 !important;
      color: #0D3058 !important;
      border-left: 4px solid #A38755;
      padding-left: calc(1rem - 4px);
    }
    
    .dark .active {
      background-color: #4b5563 !important;
      color: #fcd34d !important;
    }
  `]
})
export class SidebarComponent {
  @ViewChild('chatbot') chatbot!: ChatbotComponent;

  navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Events', route: '/events', icon: 'event' },
    { label: 'Clubs', route: '/clubs', icon: 'groups' },
    { label: 'Community', route: '/community', icon: 'people' },
    { label: 'Calendar', route: '/calendar', icon: 'calendar_today' },
    { label: 'Profile', route: '/profile', icon: 'account_circle' },
    { label: 'Settings', route: '/settings', icon: 'settings' }
  ];

  onChatbotHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#f9f5f0';
  }

  onChatbotLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = 'white';
  }

  openChatbot(): void {
    this.chatbot.openChat();
  }

  constructor(private authService: AuthService) {}
}
