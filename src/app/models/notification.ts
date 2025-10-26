export type NotificationType = 'task_created' | 'task_completed' | 'task_assigned' | 'task_updated';

export interface Notification {
  id: string;
  userId: string;
  taskId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: number;
  actionData?: {
    taskTitle?: string;
    assignedBy?: string;
  };
}
