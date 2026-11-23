export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  user_id: string;
  created_at: string;
}

export type TaskInput = Pick<Task, 'title' | 'description'>;
