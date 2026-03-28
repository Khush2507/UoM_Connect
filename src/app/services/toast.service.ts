import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toasts = new BehaviorSubject<any[]>([]);

  getToasts(): Observable<any[]> {
    return this.toasts.asObservable();
  }

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration = 3000) {
    const id = Math.random();
    const toast = { id, message, type };
    
    const current = this.toasts.value;
    this.toasts.next([...current, toast]);

    setTimeout(() => {
      const updated = this.toasts.value.filter(t => t.id !== id);
      this.toasts.next(updated);
    }, duration);
  }

  success(message: string, duration = 3000) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = 3000) {
    this.show(message, 'error', duration);
  }

  info(message: string, duration = 3000) {
    this.show(message, 'info', duration);
  }

  warning(message: string, duration = 3000) {
    this.show(message, 'warning', duration);
  }
}
