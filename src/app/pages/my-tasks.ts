import { Component, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task } from '../models/task';
import { TaskService } from '../services/task.service';
import { TaskModalComponent } from '../components/task-modal';

@Component({
  selector: 'app-my-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskModalComponent],
  template: `
    <div class="p-8">
      <div class="bg-card rounded-2xl shadow-card p-6">
        <!-- Search and Filter Bar -->
        <div class="mb-6 flex gap-4 flex-wrap items-center">
          <input
            type="text"
            [(ngModel)]="searchTerm"
            (ngModelChange)="onSearch($event)"
            placeholder="Search tasks..."
            class="flex-1 min-w-52 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">

          <!-- Priority Filter -->
          <select
            [(ngModel)]="priorityFilter"
            (ngModelChange)="applyFilters()"
            class="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all">
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <!-- Stage Filter -->
          <select
            [(ngModel)]="stageFilter"
            (ngModelChange)="applyFilters()"
            class="px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all">
            <option value="">All Stages</option>
            <option value="Not started">Not started</option>
            <option value="In progress">In progress</option>
            <option value="Completed">Completed</option>
          </select>

          <button
            (click)="resetFilters()"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            Reset
          </button>
        </div>

        <!-- Today Section -->
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Today</h3>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-light">
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-12"></th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TASK</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">DUE DATE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">STAGE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PRIORITY</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TEAM</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ASSIGNEE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let task of todayTasks()" class="border-b border-light hover:bg-gray-50 transition-colors">
                  <td class="py-4 px-4">
                    <input
                      type="checkbox"
                      [checked]="task.completed"
                      (change)="toggleTaskCompletion(task.id)"
                      class="w-5 h-5 rounded border-gray-300 cursor-pointer">
                  </td>
                  <td class="py-4 px-4 text-sm font-medium text-gray-900" [class.line-through]="task.completed" [class.text-gray-500]="task.completed">{{ task.title }}</td>
                  <td class="py-4 px-4 text-sm text-primary-600 font-medium">Today</td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.stage" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'In progress'" class="bg-primary-100 text-primary-700">In progress</span>
                    <span *ngSwitchCase="'Not started'" class="bg-gray-100 text-gray-700">Not started</span>
                    <span *ngSwitchCase="'Completed'" class="bg-green-100 text-green-700">Completed</span>
                  </span></td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.priority" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'High'" class="bg-amber-100 text-amber-700">High</span>
                    <span *ngSwitchCase="'Medium'" class="bg-orange-100 text-orange-700">Medium</span>
                    <span *ngSwitchCase="'Low'" class="bg-yellow-100 text-yellow-700">Low</span>
                  </span></td>
                  <td class="py-4 px-4 text-sm text-gray-600">{{ task.team }}</td>
                  <td class="py-4 px-4"><div class="w-8 h-8 rounded-full bg-gray-400 text-xs flex items-center justify-center text-white font-bold">{{ (task.assignee | slice:0:1) }}</div></td>
                  <td class="py-4 px-4">
                    <button
                      (click)="editTask(task)"
                      class="text-primary-600 hover:text-primary-700 text-sm font-medium mr-3">
                      Edit
                    </button>
                    <button
                      (click)="deleteTask(task.id)"
                      class="text-red-600 hover:text-red-700 text-sm font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
                <tr *ngIf="todayTasks().length === 0">
                  <td colspan="8" class="py-4 px-4 text-center text-gray-500">No tasks for today</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Tomorrow Section -->
        <div class="mb-8">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Tomorrow</h3>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-light">
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-12"></th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TASK</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">DUE DATE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">STAGE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PRIORITY</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TEAM</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ASSIGNEE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let task of tomorrowTasks()" class="border-b border-light hover:bg-gray-50 transition-colors">
                  <td class="py-4 px-4">
                    <input
                      type="checkbox"
                      [checked]="task.completed"
                      (change)="toggleTaskCompletion(task.id)"
                      class="w-5 h-5 rounded border-gray-300 cursor-pointer">
                  </td>
                  <td class="py-4 px-4 text-sm font-medium text-gray-900" [class.line-through]="task.completed" [class.text-gray-500]="task.completed">{{ task.title }}</td>
                  <td class="py-4 px-4 text-sm text-gray-500">Tomorrow</td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.stage" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'In progress'" class="bg-primary-100 text-primary-700">In progress</span>
                    <span *ngSwitchCase="'Not started'" class="bg-gray-100 text-gray-700">Not started</span>
                    <span *ngSwitchCase="'Completed'" class="bg-green-100 text-green-700">Completed</span>
                  </span></td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.priority" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'High'" class="bg-amber-100 text-amber-700">High</span>
                    <span *ngSwitchCase="'Medium'" class="bg-orange-100 text-orange-700">Medium</span>
                    <span *ngSwitchCase="'Low'" class="bg-yellow-100 text-yellow-700">Low</span>
                  </span></td>
                  <td class="py-4 px-4 text-sm text-gray-600">{{ task.team }}</td>
                  <td class="py-4 px-4"><div class="w-8 h-8 rounded-full bg-gray-400 text-xs flex items-center justify-center text-white font-bold">{{ (task.assignee | slice:0:1) }}</div></td>
                  <td class="py-4 px-4">
                    <button
                      (click)="editTask(task)"
                      class="text-primary-600 hover:text-primary-700 text-sm font-medium mr-3">
                      Edit
                    </button>
                    <button
                      (click)="deleteTask(task.id)"
                      class="text-red-600 hover:text-red-700 text-sm font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
                <tr *ngIf="tomorrowTasks().length === 0">
                  <td colspan="8" class="py-4 px-4 text-center text-gray-500">No tasks for tomorrow</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- This Week Section -->
        <div>
          <h3 class="text-lg font-semibold text-gray-900 mb-4">This Week</h3>
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-light">
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider w-12"></th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TASK</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">DUE DATE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">STAGE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PRIORITY</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">TEAM</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ASSIGNEE</th>
                  <th class="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let task of thisWeekTasks()" class="border-b border-light hover:bg-gray-50 transition-colors">
                  <td class="py-4 px-4">
                    <input
                      type="checkbox"
                      [checked]="task.completed"
                      (change)="toggleTaskCompletion(task.id)"
                      class="w-5 h-5 rounded border-gray-300 cursor-pointer">
                  </td>
                  <td class="py-4 px-4 text-sm font-medium text-gray-900" [class.line-through]="task.completed" [class.text-gray-500]="task.completed">{{ task.title }}</td>
                  <td class="py-4 px-4 text-sm text-gray-500">{{ formatDate(task.dueDate) }}</td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.stage" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'In progress'" class="bg-primary-100 text-primary-700">In progress</span>
                    <span *ngSwitchCase="'Not started'" class="bg-gray-100 text-gray-700">Not started</span>
                    <span *ngSwitchCase="'Completed'" class="bg-green-100 text-green-700">Completed</span>
                  </span></td>
                  <td class="py-4 px-4"><span [ngSwitch]="task.priority" class="inline-block px-3 py-1 text-xs font-semibold rounded-full">
                    <span *ngSwitchCase="'High'" class="bg-amber-100 text-amber-700">High</span>
                    <span *ngSwitchCase="'Medium'" class="bg-orange-100 text-orange-700">Medium</span>
                    <span *ngSwitchCase="'Low'" class="bg-yellow-100 text-yellow-700">Low</span>
                  </span></td>
                  <td class="py-4 px-4 text-sm text-gray-600">{{ task.team }}</td>
                  <td class="py-4 px-4"><div class="w-8 h-8 rounded-full bg-gray-400 text-xs flex items-center justify-center text-white font-bold">{{ (task.assignee | slice:0:1) }}</div></td>
                  <td class="py-4 px-4">
                    <button
                      (click)="editTask(task)"
                      class="text-primary-600 hover:text-primary-700 text-sm font-medium mr-3">
                      Edit
                    </button>
                    <button
                      (click)="deleteTask(task.id)"
                      class="text-red-600 hover:text-red-700 text-sm font-medium">
                      Delete
                    </button>
                  </td>
                </tr>
                <tr *ngIf="thisWeekTasks().length === 0">
                  <td colspan="8" class="py-4 px-4 text-center text-gray-500">No tasks this week</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Task Modal -->
    <app-task-modal
      #taskModal
      (taskSaved)="onTaskSaved($event)"
      (taskDeleted)="onTaskDeleted($event)">
    </app-task-modal>
  `,
  styles: []
})
export class MyTasksComponent {
  @ViewChild(TaskModalComponent) taskModal!: TaskModalComponent;

  searchTerm = signal('');
  priorityFilter = signal('');
  stageFilter = signal('');

  todayTasks = signal<Task[]>([]);
  tomorrowTasks = signal<Task[]>([]);
  thisWeekTasks = signal<Task[]>([]);

  constructor(private taskService: TaskService) {
    this.loadTasks();
  }

  private loadTasks(): void {
    this.updateTaskLists();
  }

  private updateTaskLists(): void {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const weekLater = new Date(Date.now() + 604800000).toISOString().split('T')[0];

    const tasks = this.taskService.filteredTasks();

    this.todayTasks.set(tasks.filter(t => t.dueDate === today && !t.completed));
    this.tomorrowTasks.set(tasks.filter(t => t.dueDate === tomorrow && !t.completed));
    this.thisWeekTasks.set(tasks.filter(t => {
      const taskDate = t.dueDate;
      return taskDate > tomorrow && taskDate <= weekLater && !t.completed;
    }));
  }

  onSearch(term: string): void {
    this.taskService.searchTasks(term);
    this.updateTaskLists();
  }

  applyFilters(): void {
    const filters: any = {};
    if (this.priorityFilter()) filters.priority = this.priorityFilter();
    if (this.stageFilter()) filters.stage = this.stageFilter();

    this.taskService.filterTasks(filters);
    this.updateTaskLists();
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.priorityFilter.set('');
    this.stageFilter.set('');
    this.taskService.searchTasks('');
    this.taskService.filterTasks({});
    this.updateTaskLists();
  }

  toggleTaskCompletion(taskId: string): void {
    this.taskService.toggleTaskCompletion(taskId);
    this.updateTaskLists();
  }

  editTask(task: Task): void {
    this.taskModal.openForEdit(task);
  }

  deleteTask(taskId: string): void {
    if (confirm('Are you sure you want to delete this task?')) {
      this.taskService.deleteTask(taskId);
      this.updateTaskLists();
    }
  }

  onTaskSaved(task: Task): void {
    this.updateTaskLists();
  }

  onTaskDeleted(taskId: string): void {
    this.updateTaskLists();
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr + 'T00:00:00');
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }
}
