import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService, User } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border shadow-sm sticky top-0 z-40 transition-colors duration-300">
      <div class="px-6 py-4 flex items-center justify-between">
        <!-- Logo -->
        <div class="flex items-center cursor-pointer hover:opacity-80 transition-opacity" (click)="goToDashboard()">
          <img src="assets/logo.png" alt="UoM Connect" class="h-16 object-contain">
        </div>

        <!-- User Info & Logout -->
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" (click)="goToProfile()">
            <img *ngIf="currentUser?.profilePicture" 
                 [src]="currentUser?.profilePicture" 
                 alt="Profile"
                 class="w-10 h-10 rounded-full object-cover">
            <div *ngIf="!currentUser?.profilePicture" class="w-10 h-10 rounded-full bg-gradient-to-br" 
                 [style.background]="'linear-gradient(135deg, #0D3058, #A38755)'"></div>
            <div *ngIf="currentUser">
              <p class="text-sm font-medium text-gray-900 dark:text-dark-text">{{ currentUser.name }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 capitalize">{{ currentUser.role }}</p>
            </div>
          </div>
          <button (click)="logout()" 
                  class="px-4 py-2 text-sm font-medium text-white rounded-lg transition"
                  style="background-color: #0D3058;"
                  (mouseenter)="onLogoutButtonHover($event)"
                  (mouseleave)="onLogoutButtonLeave($event)">
            Logout
          </button>
        </div>
      </div>
    </nav>
  `,
  styles: []
})
export class NavbarComponent {
  currentUser: User | null = null;

  constructor(private authService: AuthService, private router: Router) {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
    });
  }

  onLogoutButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0a1f3a';
  }

  onLogoutButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0D3058';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
}

