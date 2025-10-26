export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStage = 'In progress' | 'Not started' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  stage: TaskStage;
  priority: TaskPriority;
  team: string;
  assignee: string;
  completed: boolean;
  userId: string;
  attachments: TaskAttachment[];
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export interface TaskAttachment {
  id: string;
  name: string;
  type: string;
  url: string;
}

export interface CreateTaskPayload {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  team: string;
  assignee: string;
  tags: string[];
}
