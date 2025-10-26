import { Component, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task';
import { TaskModalComponent } from '../components/task-modal';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TaskModalComponent],
  template: `
    <div class="p-8">
      <div class="grid grid-cols-3 gap-8">
        <!-- Left: Calendar -->
        <div class="bg-card rounded-2xl shadow-card p-6">
          <div class="mb-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-semibold text-gray-900">{{ currentMonth() }}</h3>
              <div class="flex gap-2">
                <button (click)="previousMonth()" class="text-gray-500 hover:text-gray-700">←</button>
                <button (click)="nextMonth()" class="text-gray-500 hover:text-gray-700">→</button>
              </div>
            </div>

            <!-- Calendar Grid -->
            <div class="space-y-3">
              <!-- Day headers -->
              <div class="grid grid-cols-7 gap-2 text-xs text-gray-500 font-medium text-center mb-2">
                <div>Mo</div>
                <div>Tu</div>
                <div>We</div>
                <div>Th</div>
                <div>Fr</div>
                <div>Sa</div>
                <div>Su</div>
              </div>

              <!-- Calendar dates -->
              <div class="grid grid-cols-7 gap-2 text-sm">
                <button
                  *ngFor="let day of calendarDays()"
                  (click)="selectDate(day.date)"
                  [class.text-gray-400]="!day.isCurrentMonth"
                  [class.w-8]="true"
                  [class.h-8]="true"
                  [class.flex]="true"
                  [class.items-center]="true"
                  [class.justify-center]="true"
                  [class.rounded-full]="true"
                  [class.bg-primary-100]="day.isToday"
                  [class.text-primary-700]="day.isToday"
                  [class.font-semibold]="day.isToday"
                  [class.text-gray-700]="day.isCurrentMonth && !day.isToday"
                  class="hover:bg-gray-100 transition-colors">
                  {{ day.dayOfMonth }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Middle: Tasks and Categories -->
        <div class="space-y-6">
          <!-- Today's Tasks -->
          <div class="bg-card rounded-2xl shadow-card p-6">
            <h3 class="font-semibold text-gray-900 mb-4">My tasks ({{ todayTaskCount() }})</h3>
            <div class="space-y-3">
              <div
                *ngFor="let task of todayTasks()"
                class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <div
                  class="w-5 h-5 rounded-full border-2"
                  [class.border-green-500]="task.completed"
                  [class.bg-green-500]="task.completed"
                  [class.border-gray-300]="!task.completed"
                  (click)="toggleTask($event, task.id)"></div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-gray-900" [class.line-through]="task.completed" [class.text-gray-500]="task.completed">{{ task.title }}</p>
                </div>
                <span class="text-xs text-primary-600 font-medium">Today</span>
              </div>

              <div *ngIf="todayTaskCount() === 0" class="text-center text-gray-500 text-sm py-4">
                No tasks for today
              </div>
            </div>
          </div>

          <!-- Categories -->
          <div class="bg-card rounded-2xl shadow-card p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="font-semibold text-gray-900">My categories</h3>
              <button class="text-gray-500 hover:text-gray-700">⋯</button>
            </div>
            <div class="space-y-3">
              <div class="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"></path>
                  </svg>
                  <span class="text-sm font-medium text-gray-900">Work</span>
                </div>
                <div class="flex -space-x-2">
                  <div class="w-6 h-6 rounded-full bg-gray-700 border border-white"></div>
                  <div class="w-6 h-6 rounded-full bg-blue-500 border border-white"></div>
                </div>
              </div>
              <div class="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <div class="flex items-center gap-2">
                  <svg class="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"></path>
                  </svg>
                  <span class="text-sm font-medium text-gray-900">Personal</span>
                </div>
                <div class="flex -space-x-2">
                  <div class="w-6 h-6 rounded-full bg-orange-400 border border-white"></div>
                  <div class="w-6 h-6 rounded-full bg-pink-400 border border-white"></div>
                </div>
              </div>
            </div>
            <button class="w-full text-center py-3 text-gray-600 text-sm font-medium hover:bg-gray-50 rounded-lg mt-3">+ Add more</button>
          </div>
        </div>

        <!-- Right: Tracking -->
        <div class="bg-card rounded-2xl shadow-card p-6">
          <h3 class="font-semibold text-gray-900 mb-4">Recent tasks</h3>
          <div class="space-y-4">
            <div
              *ngFor="let task of recentTasks()"
              class="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer"
              [class.border]="task.completed"
              [class.border-primary-200]="task.completed"
              [class.bg-primary-50]="task.completed">
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                [class.bg-primary-500]="task.completed"
                [class.bg-gray-300]="!task.completed">
                {{ task.completed ? '✓' : '⏱' }}
              </div>
              <div class="flex-1">
                <p class="text-sm font-medium text-gray-900">{{ task.title }}</p>
                <p class="text-xs text-gray-500">{{ task.team }}</p>
              </div>
              <svg *ngIf="task.completed" class="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"></path>
              </svg>
            </div>

            <div *ngIf="recentTasks().length === 0" class="text-center text-gray-500 text-sm py-4">
              No recent tasks
            </div>
          </div>

          <button (click)="openNewTaskModal()" class="w-full mt-6 text-center py-3 text-gray-600 text-sm font-medium hover:bg-gray-50 rounded-lg flex items-center justify-center gap-2">
            <span>+</span>
            <span>Add task</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <app-task-modal #taskModal></app-task-modal>
  `,
  styles: []
})
export class DashboardComponent {
  @ViewChild(TaskModalComponent) taskModal!: TaskModalComponent;

  currentDate = signal(new Date());
  currentMonth = signal('');
  calendarDays = signal<any[]>([]);

  todayTasks = signal<Task[]>([]);
  recentTasks = signal<Task[]>([]);

  todayTaskCount = signal(0);

  constructor(private taskService: TaskService) {
    this.generateCalendar();
    this.loadTasks();
  }

  private generateCalendar(): void {
    const year = this.currentDate().getFullYear();
    const month = this.currentDate().getMonth();

    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    this.currentMonth.set(`${monthNames[month]} ${year}`);

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: any[] = [];

    // Previous month days
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        dayOfMonth: prevMonthLastDay - i,
        isCurrentMonth: false,
        isToday: false,
        date: null
      });
    }

    // Current month days
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const isToday = date.toDateString() === today.toDateString();
      days.push({
        dayOfMonth: i,
        isCurrentMonth: true,
        isToday: isToday,
        date: date.toISOString().split('T')[0]
      });
    }

    // Next month days
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        dayOfMonth: i,
        isCurrentMonth: false,
        isToday: false,
        date: null
      });
    }

    this.calendarDays.set(days);
  }

  private loadTasks(): void {
    const today = new Date().toISOString().split('T')[0];
    const tasks = this.taskService.tasks();

    const todayTasks = tasks.filter(t => t.dueDate === today && !t.completed);
    this.todayTasks.set(todayTasks);
    this.todayTaskCount.set(todayTasks.length);

    const recent = tasks.slice(-5).reverse();
    this.recentTasks.set(recent);
  }

  previousMonth(): void {
    const newDate = new Date(this.currentDate());
    newDate.setMonth(newDate.getMonth() - 1);
    this.currentDate.set(newDate);
    this.generateCalendar();
  }

  nextMonth(): void {
    const newDate = new Date(this.currentDate());
    newDate.setMonth(newDate.getMonth() + 1);
    this.currentDate.set(newDate);
    this.generateCalendar();
  }

  selectDate(date: string): void {
    // Can implement date selection logic here
  }

  toggleTask(event: any, taskId: string): void {
    event.stopPropagation();
    this.taskService.toggleTaskCompletion(taskId);
    this.loadTasks();
  }

  openNewTaskModal(): void {
    this.taskModal.openForCreate();
  }
}
