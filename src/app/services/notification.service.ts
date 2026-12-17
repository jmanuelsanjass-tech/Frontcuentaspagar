import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  severity: 'error' | 'warning';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly notificationState = signal<AppNotification[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 0;

  readonly notifications = this.notificationState.asReadonly();

  error(message: string, title: string, duration: number): void {
    this.add('error', message, title, duration);
  }

  warning(message: string, title: string, duration: number): void {
    this.add('warning', message, title, duration);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this.notificationState.update((notifications) =>
      notifications.filter((notification) => notification.id !== id),
    );
  }

  private add(
    severity: AppNotification['severity'],
    message: string,
    title: string,
    duration: number,
  ): void {
    const id = ++this.nextId;
    this.notificationState.update((notifications) => [
      ...notifications,
      { id, title, message, severity },
    ]);

    if (duration > 0) {
      this.timers.set(id, setTimeout(() => this.dismiss(id), duration));
    }
  }
}
