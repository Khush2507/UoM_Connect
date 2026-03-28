import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MatIconModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gradient-to-br relative" 
         style="background: linear-gradient(135deg, #051f35 0%, #0D3058 50%, #1a4a7a 100%);">
      <!-- Corner Logos -->
      <div class="absolute bottom-6 right-6 flex gap-4 opacity-70">
        <img src="assets/university.png" alt="University Logo" class="h-24 object-contain">
        <img src="assets/cill.png" alt="CILL Logo" class="h-24 object-contain">
      </div>

      <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <!-- Header -->
        <div class="text-center mb-8">
          <img src="assets/Icon.png" alt="UoM Connect" class="h-20 w-20 mx-auto mb-2 object-contain">
          <p class="text-gray-600">Welcome back to your university hub</p>
        </div>

        <!-- Login Form -->
        <form (ngSubmit)="login()" class="space-y-5">
          <!-- Email -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input type="email" 
                   [(ngModel)]="email" 
                   name="email"
                   placeholder="your@umail.uom.ac.mu"
                   class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-600 transition">
          </div>

          <!-- Password -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div class="relative">
              <input [type]="showPassword ? 'text' : 'password'" 
                     [(ngModel)]="password" 
                     name="password"
                     placeholder="Enter your password"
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

          <!-- Login Button -->
          <button type="submit" 
                  [disabled]="isLoading"
                  class="w-full py-2 px-4 font-semibold text-white rounded-lg transition disabled:opacity-50"
                  style="background-color: #0D3058;"
                  (mouseenter)="onLoginButtonHover($event)"
                  (mouseleave)="onLoginButtonLeave($event)">
            {{ isLoading ? 'Logging in...' : 'Login' }}
          </button>
        </form>

        <!-- Divider -->
        <div class="flex items-center my-6">
          <div class="flex-1 border-t border-gray-300"></div>
          <span class="px-3 text-gray-500 text-sm">OR</span>
          <div class="flex-1 border-t border-gray-300"></div>
        </div>

        <!-- Demo Credentials -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p class="text-xs font-semibold text-blue-900 mb-2">Demo Credentials:</p>
          <div class="space-y-1 text-xs text-blue-700">
            <p><strong>Admin:</strong> admin&#64;umail.uom.ac.mu / admin123</p>
            <p><strong>Staff:</strong> staff1&#64;umail.uom.ac.mu / staff123</p>
            <p><strong>Student:</strong> khush&#64;umail.uom.ac.mu / student123</p>
          </div>
        </div>

        <!-- Register Link -->
        <p class="text-center text-gray-600">
          Don't have an account? 
          <a routerLink="/register" class="font-semibold transition" style="color: #A38755;">Register here</a>
        </p>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent {
  email = '';
  password = '';
  isLoading = false;
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  login() {
    if (!this.email || !this.password) {
      this.toastService.warning('Please fill in all fields');
      return;
    }

    // Validate university email domain
    if (!this.email.endsWith('@umail.uom.ac.mu')) {
      this.toastService.error('This email is not registered or not a university email');
      return;
    }

    this.isLoading = true;
    this.authService.login(this.email, this.password).subscribe({
      next: (response: any) => {
        this.authService.setCurrentUser(response.user);
        this.toastService.success('Log in successful');
        this.router.navigate(['/dashboard']);
      },
      error: (error: any) => {
        this.toastService.error(error.error?.message || 'Login failed');
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  onLoginButtonHover(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0a1f3a';
  }

  onLoginButtonLeave(event: MouseEvent) {
    (event.target as HTMLElement).style.backgroundColor = '#0D3058';
  }
}
