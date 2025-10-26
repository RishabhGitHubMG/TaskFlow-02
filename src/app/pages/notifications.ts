import { Component, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../services/notification.service';
import { Notification } from '../models/notification';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-8">
      <div class="grid grid-cols-3 gap-8">
        <!-- Left: Notifications List -->
        <div class="col-span-1 bg-card rounded-2xl shadow-card p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-gray-900">Latest notifications</h3>
            <button
              (click)="clearAll()"
              class="text-xs text-gray-500 hover:text-gray-700">
              Clear all
            </button>
          </div>

          <div *ngIf="notifications().length === 0" class="text-center py-8 text-gray-500">
            <p>No notifications yet</p>
          </div>

          <div class="space-y-2">
            <div
              *ngFor="let notif of notifications()"
              class="p-4 rounded-lg cursor-pointer transition-all"
              [class.bg-primary-50]="selectedNotification()?.id === notif.id"
              [class.border-l-4]="selectedNotification()?.id === notif.id"
              [class.border-primary-500]="selectedNotification()?.id === notif.id"
              (click)="selectNotification(notif)">
              <div class="flex items-start gap-3">
                <div class="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1" [ngSwitch]="getNotificationType(notif.type)">
                  <div *ngSwitchDefault class="border-2 border-gray-300 w-full h-full rounded-full"></div>
                  <svg *ngSwitchCase="'completed'" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20" [attr.background]="'bg-green-500'">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-gray-900">{{ notif.title }}</p>
                  <p class="text-xs text-gray-600 truncate">{{ notif.message }}</p>
                </div>
                <button
                  (click)="deleteNotification($event, notif.id)"
                  class="text-gray-400 hover:text-gray-600 text-lg flex-shrink-0">
                  ×
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right: Notification Details -->
        <div class="col-span-2 bg-card rounded-2xl shadow-card p-6">
          <div *ngIf="selectedNotification()">
            <div class="flex items-start justify-between mb-6">
              <h2 class="text-2xl font-bold text-gray-900">{{ selectedNotification()?.title }}</h2>
              <button
                (click)="selectedNotification.set(null)"
                class="text-gray-500 hover:text-gray-700 text-2xl">
                ×
              </button>
            </div>

            <div class="space-y-6">
              <!-- Message -->
              <div>
                <p class="text-gray-700 leading-relaxed">{{ selectedNotification()?.message }}</p>
              </div>

              <!-- Metadata -->
              <div class="grid grid-cols-2 gap-4 pt-6 border-t border-light">
                <div>
                  <p class="text-xs font-semibold text-gray-500 uppercase mb-2">Type</p>
                  <p class="text-sm text-gray-900">{{ getNotificationTypeLabel(selectedNotification()?.type) }}</p>
                </div>
                <div>
                  <p class="text-xs font-semibold text-gray-500 uppercase mb-2">Time</p>
                  <p class="text-sm text-gray-900">{{ formatTime(selectedNotification()?.createdAt) }}</p>
                </div>
                <div>
                  <p class="text-xs font-semibold text-gray-500 uppercase mb-2">Status</p>
                  <p class="text-sm text-gray-900">
                    <span *ngIf="!selectedNotification()?.read" class="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">Unread</span>
                    <span *ngIf="selectedNotification()?.read" class="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full">Read</span>
                  </p>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="pt-6 border-t border-light flex gap-3">
                <button
                  *ngIf="!selectedNotification()?.read"
                  (click)="markAsRead(selectedNotification()?.id)"
                  class="px-6 py-2 border border-gray-300 rounded-full text-sm text-gray-700 font-medium hover:bg-gray-50 transition-colors">
                  Mark as read
                </button>
                <button
                  (click)="deleteNotification(null, selectedNotification()?.id)"
                  class="px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full text-sm font-medium transition-colors">
                  Delete
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="!selectedNotification()" class="text-center py-16">
            <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
            </svg>
            <p class="text-gray-500 text-lg">Select a notification to view details</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class NotificationsComponent {
  notifications = signal<Notification[]>([]);
  selectedNotification = signal<Notification | null>(null);

  constructor(private notificationService: NotificationService) {
    this.loadNotifications();
  }

  private loadNotifications(): void {
    this.notifications.set(this.notificationService.notifications());
  }

  selectNotification(notif: Notification): void {
    this.selectedNotification.set(notif);
    if (!notif.read) {
      this.markAsRead(notif.id);
    }
  }

  markAsRead(notificationId: string | undefined): void {
    if (notificationId) {
      this.notificationService.markAsRead(notificationId);
      this.loadNotifications();
      const selected = this.selectedNotification();
      if (selected && selected.id === notificationId) {
        this.selectedNotification.set({ ...selected, read: true });
      }
    }
  }

  deleteNotification(event: any, notificationId: string | undefined): void {
    if (event) {
      event.stopPropagation();
    }

    if (notificationId) {
      this.notificationService.deleteNotification(notificationId);
      this.loadNotifications();

      if (this.selectedNotification()?.id === notificationId) {
        this.selectedNotification.set(null);
      }
    }
  }

  clearAll(): void {
    if (confirm('Are you sure you want to clear all notifications?')) {
      this.notificationService.clearAll();
      this.loadNotifications();
      this.selectedNotification.set(null);
    }
  }

  getNotificationType(type: string): string {
    if (type === 'task_completed') return 'completed';
    return 'default';
  }

  getNotificationTypeLabel(type: string | undefined): string {
    const labels: { [key: string]: string } = {
      'task_created': 'Task Created',
      'task_completed': 'Task Completed',
      'task_assigned': 'Task Assigned',
      'task_updated': 'Task Updated'
    };
    return labels[type || ''] || 'Notification';
  }

  formatTime(timestamp: number | undefined): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;

    return date.toLocaleDateString();
  }
}
