import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="fixed bottom-6 right-6 space-y-3 z-50">
      <div *ngFor="let toast of toasts" 
           class="px-4 py-3 rounded-lg text-white font-medium shadow-lg animation-slide-in"
           [ngClass]="getToastClasses(toast.type)">
        <div class="flex items-center gap-2">
          <mat-icon class="text-xl">{{ getIcon(toast.type) }}</mat-icon>
          <span>{{ toast.message }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slideIn {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    .animation-slide-in {
      animation: slideIn 0.3s ease-out;
    }
  `]
})
export class ToastComponent implements OnInit {
  toasts: any[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit() {
    this.toastService.getToasts().subscribe(toasts => {
      this.toasts = toasts;
    });
  }

  getToastClasses(type: string): string {
    const classes: { [key: string]: string } = {
      'success': 'bg-green-500',
      'error': 'bg-red-500',
      'info': 'bg-blue-500',
      'warning': 'bg-yellow-500'
    };
    return classes[type] || 'bg-gray-500';
  }

  getIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'success': 'check_circle',
      'error': 'error',
      'info': 'info',
      'warning': 'warning'
    };
    return icons[type] || 'circle';
  }
}
