import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { AuthService, User } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  template: `
    <div class="p-8 max-w-2xl mx-auto bg-light-bg dark:bg-dark-bg transition-colors duration-300">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-4xl font-bold text-gray-900 dark:text-gray-100"><mat-icon class="align-middle mr-2">settings</mat-icon>Settings</h1>
      </div>

      <!-- Settings Sections -->
      <div class="space-y-6">
        <!-- Appearance -->
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 transition-colors duration-300">
          <h2 class="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>palette</mat-icon>Appearance</h2>
          
          <div class="space-y-4">
            <!-- Theme Toggle -->
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900 dark:text-dark-text">Theme</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">Choose between light and dark mode</p>
              </div>
              <div class="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                <button (click)="setTheme('light')"
                        [ngClass]="theme === 'light' ? 'text-gray-900 dark:text-yellow-300' : 'bg-transparent text-gray-600 dark:text-gray-400'"
                        class="px-6 py-2 rounded-lg font-medium transition duration-200 flex items-center gap-1">
                  <mat-icon class="text-lg">light_mode</mat-icon>Light
                </button>
                <button (click)="setTheme('dark')"
                        [ngClass]="theme === 'dark' ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-yellow-300 shadow-md' : 'bg-transparent text-gray-600 dark:text-gray-400'"
                        class="px-6 py-2 rounded-lg font-medium transition duration-200 flex items-center gap-1">
                  <mat-icon class="text-lg">dark_mode</mat-icon>Dark
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Notifications -->
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 transition-colors duration-300">
          <h2 class="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>notifications</mat-icon>Notifications</h2>
          
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="font-medium text-gray-900 dark:text-dark-text">In-app Notifications</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">Get notifications inside the app</p>
              </div>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="notificationSettings.inApp" name="inApp"
                       class="w-5 h-5 cursor-pointer">
              </label>
            </div>

            <div class="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-dark-border">
              <div>
                <p class="font-medium text-gray-900 dark:text-dark-text">Email Notifications</p>
                <p class="text-sm text-gray-600 dark:text-gray-400">Receive email for events and updates</p>
              </div>
              <label class="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" [(ngModel)]="notificationSettings.email" name="email"
                       class="w-5 h-5 cursor-pointer">
              </label>
            </div>
          </div>
        </div>

        <!-- Privacy & Security -->
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 transition-colors duration-300">
          <h2 class="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>security</mat-icon>Privacy & Security</h2>
          
          <div class="space-y-4">
            <button (click)="showChangePasswordModal = true" class="w-full text-left px-4 py-3 border border-gray-200 dark:border-dark-border dark:bg-dark-card dark:text-dark-text rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex justify-between items-center">
              <span>Change Password</span>
              <span class="text-gray-400">→</span>
            </button>
            <button class="w-full text-left px-4 py-3 border border-gray-200 dark:border-dark-border dark:bg-dark-card dark:text-dark-text rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex justify-between items-center">
              <span>Two-Factor Authentication</span>
              <span class="text-gray-400">→</span>
            </button>
          </div>
        </div>

        <!-- About -->
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-sm border border-gray-200 dark:border-dark-border p-6 transition-colors duration-300">
          <h2 class="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100 flex items-center gap-2"><mat-icon>info</mat-icon>About</h2>
          
          <div class="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <p><strong class="text-gray-900 dark:text-dark-text">App Version:</strong> 1.0.0</p>
            <p><strong class="text-gray-900 dark:text-dark-text">Created by:</strong> Khush RAMTOHUL, Cohort 2023</p>
            <p><strong class="text-gray-900 dark:text-dark-text">Motto:</strong> Created by students, For students, Powered by vibes</p>
          </div>
        </div>
      </div>

      <!-- Change Password Modal -->
      <div *ngIf="showChangePasswordModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white dark:bg-dark-card rounded-lg shadow-xl p-8 max-w-md w-full mx-4 transition-colors duration-300">
          <h2 class="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Change Password</h2>
          
          <form (ngSubmit)="changePassword()" class="space-y-4">
            <!-- Current Password -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Current Password</label>
              <input type="password" 
                     [(ngModel)]="passwordForm.currentPassword" 
                     name="currentPassword"
                     placeholder="Enter current password"
                     class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
            </div>

            <!-- New Password -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">New Password</label>
              <input type="password" 
                     [(ngModel)]="passwordForm.newPassword" 
                     name="newPassword"
                     placeholder="Enter new password"
                     class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
            </div>

            <!-- Confirm Password -->
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Confirm New Password</label>
              <input type="password" 
                     [(ngModel)]="passwordForm.confirmPassword" 
                     name="confirmPassword"
                     placeholder="Confirm new password"
                     class="w-full px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-dark-text focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
            </div>

            <!-- Buttons -->
            <div class="flex gap-4 pt-6">
              <button type="button" 
                      (click)="showChangePasswordModal = false"
                      class="flex-1 px-4 py-2 border border-gray-300 dark:border-dark-border rounded-lg font-semibold text-gray-700 dark:text-dark-text dark:bg-gray-700 transition hover:bg-gray-50 dark:hover:bg-gray-600">
                Cancel
              </button>
              <button type="submit" 
                      class="flex-1 px-4 py-2 text-white font-semibold rounded-lg transition"
                      style="background-color: #0D3058;">
                Change Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class SettingsComponent implements OnInit {
  currentUser: User | null = null;
  theme = 'light';
  showChangePasswordModal = false;
  notificationSettings = {
    inApp: true,
    email: true
  };
  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.authService.getCurrentUser().subscribe(user => {
      this.currentUser = user;
      if (user?.theme) {
        this.theme = user.theme;
        this.applyThemeToUI(user.theme as 'light' | 'dark');
      }
    });
  }

  setTheme(newTheme: 'light' | 'dark') {
    this.theme = newTheme;
    
    // Save to localStorage first
    localStorage.setItem('appTheme', newTheme);
    
    // Apply theme immediately to UI
    this.applyThemeToUI(newTheme);
    
    if (this.currentUser) {
      this.userService.updateUser(this.currentUser.id, { theme: newTheme }).subscribe({
        next: () => {
          const updatedUser: any = { ...this.currentUser, theme: newTheme };
          this.authService.setCurrentUser(updatedUser);
          this.toastService.success('Theme updated');
        },
        error: () => {
          // Theme is already applied locally and saved to localStorage
          // Only log the error, don't show to user since UI already updated
          console.error('Failed to persist theme to database');
        }
      });
    }
  }

  applyThemeToUI(theme: 'light' | 'dark') {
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

  changePassword() {
    if (!this.passwordForm.currentPassword.trim()) {
      this.toastService.warning('Please enter your current password');
      return;
    }

    if (!this.passwordForm.newPassword.trim()) {
      this.toastService.warning('Please enter a new password');
      return;
    }

    if (this.passwordForm.newPassword.length < 6) {
      this.toastService.warning('New password must be at least 6 characters long');
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      this.toastService.error('Passwords do not match');
      return;
    }

    if (!this.currentUser) {
      console.error('No current user found');
      this.toastService.error('User session not found. Please log in again.');
      return;
    }

    console.log('Attempting password change for user:', this.currentUser.id);
    
    this.userService.changePassword(
      this.currentUser.id,
      this.passwordForm.currentPassword,
      this.passwordForm.newPassword
    ).subscribe({
      next: () => {
        console.log('Password changed successfully');
        this.toastService.success('Password changed successfully');
        this.resetPasswordForm();
        this.showChangePasswordModal = false;
      },
      error: (error) => {
        console.error('Password change error:', error);
        this.toastService.error(error.error?.message || 'Failed to change password. Current password may be incorrect.');
      }
    });
  }

  resetPasswordForm() {
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
  }
}
