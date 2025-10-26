import { Component, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { TaskModalComponent } from '../components/task-modal';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, TaskModalComponent],
  template: `
    <div class="flex h-screen bg-page">
      <!-- Sidebar Navigation -->
      <div class="w-56 bg-sidebar border-r border-light flex flex-col">
        <!-- Logo -->
        <div class="p-6">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-primary-500 flex items-center justify-center text-sm font-bold text-gray-900">
              AZ
            </div>
            <span class="font-serif text-lg font-semibold text-primary-800">Organizo</span>
          </div>
        </div>

        <!-- Navigation Items -->
        <nav class="flex-1 px-4 py-4">
          <a
            routerLink="/dashboard"
            routerLinkActive="bg-yellow-100 border-l-4 border-primary-500"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-3m0 0l7-4 7 4M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9m-9 3l4 4m0 0l4-4m-4 4V5"></path>
            </svg>
            <span class="text-sm font-medium">Dashboard</span>
          </a>

          <a
            routerLink="/my-tasks"
            routerLinkActive="bg-yellow-100 border-l-4 border-primary-500"
            class="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path>
            </svg>
            <span class="text-sm font-medium">My tasks</span>
          </a>

          <a
            routerLink="/notifications"
            routerLinkActive="bg-yellow-100 border-l-4 border-primary-500"
            class="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
            </svg>
            <span class="text-sm font-medium">Notifications</span>
            <span *ngIf="unreadCount() > 0" class="ml-auto bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {{ unreadCount() }}
            </span>
          </a>
        </nav>

        <!-- Bottom Navigation -->
        <div class="p-4 border-t border-light">
          <a
            routerLink="/settings"
            class="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
            </svg>
            <span class="text-sm font-medium">Settings</span>
          </a>

          <a
            routerLink="/profile"
            class="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors mb-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 0a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <span class="text-sm font-medium">Profile</span>
          </a>

          <button
            (click)="onLogout()"
            class="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
            </svg>
            <span class="text-sm font-medium">Log out</span>
          </button>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-1 flex flex-col overflow-hidden">
        <!-- Top Bar -->
        <div class="bg-card border-b border-light px-8 py-4 flex items-center justify-between">
          <input
            type="text"
            placeholder="Search"
            class="px-4 py-2 bg-gray-100 rounded-lg text-sm text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 w-64">

          <div class="flex items-center gap-4">
            <button
              (click)="onNewTask()"
              class="bg-primary-500 hover:bg-primary-600 text-gray-900 font-semibold py-2 px-4 rounded-full text-sm transition-colors flex items-center gap-2">
              <span>+</span>
              <span>New task</span>
            </button>
            <button class="text-gray-500 hover:text-gray-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8a4 4 0 014-4h10a4 4 0 014 4v8a4 4 0 01-4 4H7a4 4 0 01-4-4V8z"></path>
              </svg>
            </button>
            <button class="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-sm font-bold text-gray-900">
              {{ (currentUserInitials() || 'AZ') }}
            </button>
          </div>
        </div>

        <!-- Page Content -->
        <div class="flex-1 overflow-auto">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <app-task-modal #taskModal></app-task-modal>
  `,
  styles: []
})
export class LayoutComponent {
  taskModal = viewChild(TaskModalComponent);
  unreadCount = signal(0);
  currentUserInitials = signal('');

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.updateUnreadCount();
    this.updateUserInitials();
  }

  private updateUnreadCount(): void {
    this.unreadCount.set(this.notificationService.getUnreadCount());
  }

  private updateUserInitials(): void {
    const user = this.authService.currentUser();
    if (user) {
      const names = user.fullName.split(' ');
      const initials = names.map(n => n[0]).join('').toUpperCase();
      this.currentUserInitials.set(initials || 'AZ');
    }
  }

  onNewTask(): void {
    this.taskModal()?.openForCreate();
  }

  onLogout(): void {
    if (confirm('Are you sure you want to log out?')) {
      this.authService.logout();
    }
  }
}
