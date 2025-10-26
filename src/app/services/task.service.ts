import { Injectable, signal } from '@angular/core';
import { Task, CreateTaskPayload, TaskStage } from '../models/task';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly TASKS_STORAGE_KEY = 'app_tasks';

  tasks = signal<Task[]>([]);
  filteredTasks = signal<Task[]>([]);

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService
  ) {
    this.loadTasks();
  }

  private loadTasks(): void {
    const data = localStorage.getItem(this.TASKS_STORAGE_KEY);
    const allTasks: Task[] = data ? JSON.parse(data) : [];

    const user = this.authService.currentUser();
    if (user) {
      const userTasks = allTasks.filter(t => t.userId === user.id);
      this.tasks.set(userTasks);
      this.filteredTasks.set(userTasks);
    } else {
      this.tasks.set([]);
      this.filteredTasks.set([]);
    }
  }

  private saveTasks(allTasks: Task[]): void {
    localStorage.setItem(this.TASKS_STORAGE_KEY, JSON.stringify(allTasks));
    this.loadTasks();
  }

  createTask(payload: CreateTaskPayload): { success: boolean; message: string; task?: Task } {
    const user = this.authService.currentUser();
    if (!user) {
      return { success: false, message: 'User not authenticated' };
    }

    const newTask: Task = {
      id: this.generateId(),
      ...payload,
      completed: false,
      userId: user.id,
      attachments: [],
      stage: 'Not started',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const allTasks = this.getAllTasks();
    allTasks.push(newTask);
    this.saveTasks(allTasks);

    this.notificationService.createNotification({
      userId: user.id,
      taskId: newTask.id,
      type: 'task_created',
      title: 'Task Created',
      message: `Task "${newTask.title}" has been created.`,
      actionData: { taskTitle: newTask.title }
    });

    return { success: true, message: 'Task created successfully', task: newTask };
  }

  getTask(taskId: string): Task | undefined {
    return this.tasks().find(t => t.id === taskId);
  }

  updateTask(taskId: string, updates: Partial<Task>): { success: boolean; message: string; task?: Task } {
    const allTasks = this.getAllTasks();
    const taskIndex = allTasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return { success: false, message: 'Task not found' };
    }

    const updatedTask: Task = {
      ...allTasks[taskIndex],
      ...updates,
      updatedAt: Date.now()
    };

    allTasks[taskIndex] = updatedTask;
    this.saveTasks(allTasks);

    this.notificationService.createNotification({
      userId: updatedTask.userId,
      taskId: taskId,
      type: 'task_updated',
      title: 'Task Updated',
      message: `Task "${updatedTask.title}" has been updated.`,
      actionData: { taskTitle: updatedTask.title }
    });

    return { success: true, message: 'Task updated successfully', task: updatedTask };
  }

  toggleTaskCompletion(taskId: string): { success: boolean; message: string; task?: Task } {
    const task = this.getTask(taskId);
    if (!task) {
      return { success: false, message: 'Task not found' };
    }

    const newStage: TaskStage = task.completed ? 'Not started' : 'Completed';
    return this.updateTask(taskId, {
      completed: !task.completed,
      stage: newStage
    });
  }

  deleteTask(taskId: string): { success: boolean; message: string } {
    const allTasks = this.getAllTasks();
    const taskIndex = allTasks.findIndex(t => t.id === taskId);

    if (taskIndex === -1) {
      return { success: false, message: 'Task not found' };
    }

    allTasks.splice(taskIndex, 1);
    this.saveTasks(allTasks);

    return { success: true, message: 'Task deleted successfully' };
  }

  searchTasks(searchTerm: string): void {
    if (!searchTerm.trim()) {
      this.filteredTasks.set(this.tasks());
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = this.tasks().filter(task =>
      task.title.toLowerCase().includes(term) ||
      task.description.toLowerCase().includes(term) ||
      task.team.toLowerCase().includes(term) ||
      task.tags.some(tag => tag.toLowerCase().includes(term))
    );

    this.filteredTasks.set(filtered);
  }

  filterTasks(filters: {
    priority?: string;
    stage?: string;
    team?: string;
    dueDate?: string;
  }): void {
    let filtered = this.tasks();

    if (filters.priority) {
      filtered = filtered.filter(t => t.priority === filters.priority);
    }

    if (filters.stage) {
      filtered = filtered.filter(t => t.stage === filters.stage);
    }

    if (filters.team) {
      filtered = filtered.filter(t => t.team === filters.team);
    }

    if (filters.dueDate) {
      filtered = filtered.filter(t => t.dueDate === filters.dueDate);
    }

    this.filteredTasks.set(filtered);
  }

  getTasksByDueDate(dueDate: string): Task[] {
    return this.tasks().filter(t => t.dueDate === dueDate && !t.completed);
  }

  getTasksByStage(stage: TaskStage): Task[] {
    return this.tasks().filter(t => t.stage === stage);
  }

  getTasksByPriority(priority: string): Task[] {
    return this.tasks().filter(t => t.priority === priority);
  }

  private getAllTasks(): Task[] {
    const data = localStorage.getItem(this.TASKS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  private generateId(): string {
    return 'task_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }
}
