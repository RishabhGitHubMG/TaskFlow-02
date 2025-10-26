import { Injectable, signal } from '@angular/core';
import { Notification, NotificationType } from '../models/notification';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private readonly NOTIFICATIONS_STORAGE_KEY = 'app_notifications';

  notifications = signal<Notification[]>([]);
  unreadCount = signal(0);

  constructor(private authService: AuthService) {
    this.loadNotifications();
  }

  private loadNotifications(): void {
    const data = localStorage.getItem(this.NOTIFICATIONS_STORAGE_KEY);
    const allNotifications: Notification[] = data ? JSON.parse(data) : [];

    const user = this.authService.currentUser();
    if (user) {
      const userNotifications = allNotifications.filter(n => n.userId === user.id);
      this.notifications.set(userNotifications);
      this.updateUnreadCount();
    } else {
      this.notifications.set([]);
      this.unreadCount.set(0);
    }
  }

  private saveNotifications(allNotifications: Notification[]): void {
    localStorage.setItem(this.NOTIFICATIONS_STORAGE_KEY, JSON.stringify(allNotifications));
    this.loadNotifications();
  }

  createNotification(notification: Omit<Notification, 'id' | 'read' | 'createdAt'>): void {
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      read: false,
      createdAt: Date.now()
    };

    const allNotifications = this.getAllNotifications();
    allNotifications.push(newNotification);
    this.saveNotifications(allNotifications);
  }

  markAsRead(notificationId: string): void {
    const allNotifications = this.getAllNotifications();
    const notification = allNotifications.find(n => n.id === notificationId);

    if (notification) {
      notification.read = true;
      this.saveNotifications(allNotifications);
    }
  }

  markAllAsRead(): void {
    const allNotifications = this.getAllNotifications();
    const user = this.authService.currentUser();

    if (user) {
      allNotifications.forEach(n => {
        if (n.userId === user.id) {
          n.read = true;
        }
      });
      this.saveNotifications(allNotifications);
    }
  }

  deleteNotification(notificationId: string): void {
    const allNotifications = this.getAllNotifications();
    const index = allNotifications.findIndex(n => n.id === notificationId);

    if (index !== -1) {
      allNotifications.splice(index, 1);
      this.saveNotifications(allNotifications);
    }
  }

  clearAll(): void {
    const allNotifications = this.getAllNotifications();
    const user = this.authService.currentUser();

    if (user) {
      const filtered = allNotifications.filter(n => n.userId !== user.id);
      this.saveNotifications(filtered);
    }
  }

  getUnreadCount(): number {
    return this.notifications().filter(n => !n.read).length;
  }

  private updateUnreadCount(): void {
    this.unreadCount.set(this.getUnreadCount());
  }

  private getAllNotifications(): Notification[] {
    const data = localStorage.getItem(this.NOTIFICATIONS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private generateId(): string {
    return 'notif_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
