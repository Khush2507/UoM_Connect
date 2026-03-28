import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './services/auth.service';
import { ToastService } from './services/toast.service';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NavbarComponent } from './components/navbar/navbar.component';
import { ToastComponent } from './components/toast/toast.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, ToastComponent, SidebarComponent, MatIconModule],
  template: `
    <div class="h-screen w-screen flex flex-col bg-light-bg dark:bg-dark-bg text-light-text dark:text-dark-text transition-colors duration-300">
      <!-- Navbar -->
      <app-navbar *ngIf="isLoggedIn$ | async"></app-navbar>

      <!-- Main Container -->
      <div class="flex flex-1 overflow-hidden" *ngIf="isLoggedIn$ | async">
        <!-- Sidebar -->
        <app-sidebar></app-sidebar>

        <!-- Main Content -->
        <main class="flex-1 overflow-y-auto bg-light-bg dark:bg-dark-bg">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Auth Pages (No Navbar/Sidebar) -->
      <div class="flex-1" *ngIf="!(isLoggedIn$ | async)">
        <router-outlet></router-outlet>
      </div>

      <!-- Toast Notifications -->
      <app-toast></app-toast>
    </div>
  `,
  styles: [`
    :host {
      --light-bg: #f9fafb;
      --light-text: #111827;
      --light-card: #ffffff;
      --dark-bg: #1f2937;
      --dark-text: #f9fafb;
      --dark-card: #374151;
    }

    :host.dark {
      color-scheme: dark;
    }

    :host:not(.dark) {
      color-scheme: light;
    }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  isLoggedIn$ = this.authService.getCurrentUser().pipe(
    takeUntil(this.destroy$)
  );

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    // Load theme from localStorage and apply it
    const savedTheme = localStorage.getItem('appTheme') as 'light' | 'dark' || 'light';
    this.applyTheme(savedTheme as 'light' | 'dark');
  }

  private applyTheme(theme: 'light' | 'dark') {
    const htmlElement = document.documentElement;
    const appRoot = document.querySelector('app-root');
    
    if (theme === 'dark') {
      htmlElement.classList.add('dark');
      appRoot?.classList.add('dark');
    } else {
      htmlElement.classList.remove('dark');
      appRoot?.classList.remove('dark');
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
