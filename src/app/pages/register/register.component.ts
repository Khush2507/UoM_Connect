import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br" 
         style="background: linear-gradient(135deg, #0D3058 0%, #1a4a7a 100%);">
      <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <!-- Header -->
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold mb-2 text-gray-900 dark:text-gray-100">UoM Connect</h1>
          <p class="text-gray-600">Create your account</p>
        </div>

        <!-- Register Form -->
        <form (ngSubmit)="register()" class="space-y-5">
          <!-- Name -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input type="text" 
                   [(ngModel)]="name" 
                   name="name"
                   placeholder="Your full name"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
          </div>

          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">University Email</label>
            <input type="email" 
                   [(ngModel)]="email" 
                   name="email"
                   placeholder="you&#64;umail.uom.ac.mu"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
            <p class="text-xs text-gray-500 mt-1">Must use your &#64;umail.uom.ac.mu email</p>
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div class="relative">
              <input [type]="showPassword ? 'text' : 'password'" 
                     [(ngModel)]="password" 
                     name="password"
                     placeholder="Minimum 6 characters"
                     class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 transition pr-10">
              <button type="button"
                      (click)="togglePasswordVisibility()"
                      class="absolute right-3 top-2.5 text-gray-600 hover:text-gray-800 transition">
                <mat-icon [ngClass]="{'text-yellow-600': showPassword}">
                  {{ showPassword ? 'visibility' : 'visibility_off' }}
                </mat-icon>
              </button>
            </div>
          </div>

          <!-- Confirm Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <div class="relative">
              <input [type]="showConfirmPassword ? 'text' : 'password'" 
                     [(ngModel)]="confirmPassword" 
                     name="confirmPassword"
                     placeholder="Re-enter your password"
                     class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 transition pr-10"
                     [ngClass]="{'border-red-500': password && confirmPassword && password !== confirmPassword}">
              <button type="button"
                      (click)="toggleConfirmPasswordVisibility()"
                      class="absolute right-3 top-2.5 text-gray-600 hover:text-gray-800 transition">
                <mat-icon [ngClass]="{'text-yellow-600': showConfirmPassword}">
                  {{ showConfirmPassword ? 'visibility' : 'visibility_off' }}
                </mat-icon>
              </button>
            </div>
            <p *ngIf="password && confirmPassword && password !== confirmPassword" 
               class="text-xs text-red-500 mt-1">Passwords do not match</p>
          </div>

          <!-- Register Button -->
          <button type="submit" 
                  [disabled]="isLoading"
                  class="w-full py-2 px-4 font-semibold text-white rounded-lg transition disabled:opacity-50"
                  style="background-color: #0D3058;"
                  (mouseenter)="onRegisterButtonHover($event)"
                  (mouseleave)="onRegisterButtonLeave($event)">
            {{ isLoading ? 'Creating account...' : 'Register' }}
          </button>
        </form>

        <!-- Divider -->
        <div class="flex items-center my-6">
          <div class="flex-1 border-t border-gray-300"></div>
        </div>

        <!-- Login Link -->
        <p class="text-center text-gray-600">
          Already have an account? 
          <a routerLink="/login" class="font-semibold transition" style="color: #A38755;">Login here</a>
        </p>
      </div>
    </div>
  `,
  styles: []
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  register() {
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.toastService.warning('Please fill in all fields');
      return;
    }

    if (this.password.length < 6) {
      this.toastService.warning('Password must be at least 6 characters');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.toastService.warning('Passwords do not match');
      return;
    }

    if (!this.email.endsWith('@umail.uom.ac.mu')) {
      this.toastService.warning('Please use your @umail.uom.ac.mu email address');
      return;
    }

    this.isLoading = true;
    this.authService.register(this.email, this.password, this.name).subscribe({
      next: (response: any) => {
        this.toastService.success('Registration successful. Please log in.');
        this.router.navigate(['/login']);
      },
      error: (error: any) => {
        this.toastService.error(error.error?.message || 'Registration failed');
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  onRegisterButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0a1f3a';
  }

  onRegisterButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0D3058';
  }
}

