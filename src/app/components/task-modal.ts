import { Component, signal, effect, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, CreateTaskPayload } from '../models/task';
import { TaskService } from '../services/task.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div *ngIf="isOpen()" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-2xl shadow-lg w-full max-w-2xl max-h-96 overflow-y-auto">
        <div class="p-6">
          <!-- Header -->
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold text-gray-900">
              {{ editingTaskId() ? 'Edit Task' : 'Create Task' }}
            </h2>
            <button
              (click)="closeModal()"
              class="text-gray-500 hover:text-gray-700 text-2xl">
              ×
            </button>
          </div>

          <form (ngSubmit)="onSubmit()" class="space-y-6">
            <!-- Title -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Task Title</label>
              <input
                type="text"
                [(ngModel)]="title"
                name="title"
                placeholder="Enter task title"
                class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
            </div>

            <!-- Description -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                [(ngModel)]="description"
                name="description"
                placeholder="Enter task description"
                rows="3"
                class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all resize-none"></textarea>
            </div>

            <!-- Two Column Layout -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Due Date -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="date"
                  [(ngModel)]="dueDate"
                  name="dueDate"
                  class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
              </div>

              <!-- Priority -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  [(ngModel)]="priority"
                  name="priority"
                  class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>

              <!-- Team -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Team</label>
                <input
                  type="text"
                  [(ngModel)]="team"
                  name="team"
                  placeholder="e.g., Marketing, Operations"
                  class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
              </div>

              <!-- Assignee -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Assignee</label>
                <input
                  type="text"
                  [(ngModel)]="assignee"
                  name="assignee"
                  placeholder="e.g., John Doe"
                  class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
              </div>
            </div>

            <!-- Tags -->
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
              <input
                type="text"
                [(ngModel)]="tagsInput"
                name="tagsInput"
                placeholder="e.g., urgent, important"
                class="w-full px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all">
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-3 justify-end pt-4 border-t border-light">
              <button
                type="button"
                (click)="closeModal()"
                class="px-6 py-2 border-2 border-gray-700 text-gray-700 font-medium rounded-full hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                class="px-6 py-2 bg-primary-500 hover:bg-primary-600 text-gray-900 font-semibold rounded-full transition-colors">
                {{ editingTaskId() ? 'Update Task' : 'Create Task' }}
              </button>
              <button
                *ngIf="editingTaskId()"
                type="button"
                (click)="deleteTask()"
                class="px-6 py-2 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-full transition-colors">
                Delete
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class TaskModalComponent {
  isOpen = signal(false);
  editingTaskId = signal<string | null>(null);

  title = signal('');
  description = signal('');
  dueDate = signal('');
  priority = signal<'High' | 'Medium' | 'Low'>('Medium');
  team = signal('');
  assignee = signal('');
  tagsInput = signal('');

  taskSaved = output<Task>();
  taskDeleted = output<string>();

  constructor(private taskService: TaskService) {}

  openForCreate(): void {
    this.resetForm();
    this.editingTaskId.set(null);
    this.isOpen.set(true);
  }

  openForEdit(task: Task): void {
    this.title.set(task.title);
    this.description.set(task.description);
    this.dueDate.set(task.dueDate);
    this.priority.set(task.priority);
    this.team.set(task.team);
    this.assignee.set(task.assignee);
    this.tagsInput.set(task.tags.join(', '));
    this.editingTaskId.set(task.id);
    this.isOpen.set(true);
  }

  closeModal(): void {
    this.isOpen.set(false);
    this.resetForm();
  }

  onSubmit(): void {
    if (!this.title().trim()) {
      alert('Please enter a task title');
      return;
    }

    if (!this.dueDate()) {
      alert('Please select a due date');
      return;
    }

    const tags = this.tagsInput()
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (this.editingTaskId()) {
      const result = this.taskService.updateTask(this.editingTaskId()!, {
        title: this.title(),
        description: this.description(),
        dueDate: this.dueDate(),
        priority: this.priority(),
        team: this.team(),
        assignee: this.assignee(),
        tags
      });

      if (result.success && result.task) {
        this.taskSaved.emit(result.task);
        this.closeModal();
      }
    } else {
      const payload: CreateTaskPayload = {
        title: this.title(),
        description: this.description(),
        dueDate: this.dueDate(),
        priority: this.priority(),
        team: this.team(),
        assignee: this.assignee(),
        tags
      };

      const result = this.taskService.createTask(payload);
      if (result.success && result.task) {
        this.taskSaved.emit(result.task);
        this.closeModal();
      }
    }
  }

  deleteTask(): void {
    if (this.editingTaskId() && confirm('Are you sure you want to delete this task?')) {
      const result = this.taskService.deleteTask(this.editingTaskId()!);
      if (result.success) {
        this.taskDeleted.emit(this.editingTaskId()!);
        this.closeModal();
      }
    }
  }

  private resetForm(): void {
    this.title.set('');
    this.description.set('');
    this.dueDate.set(new Date().toISOString().split('T')[0]);
    this.priority.set('Medium');
    this.team.set('');
    this.assignee.set('');
    this.tagsInput.set('');
  }
}
