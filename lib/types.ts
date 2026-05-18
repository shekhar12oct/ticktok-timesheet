export type StatusKey = "submitted" | "draft" | "missing";

export interface Entry {
  id: string;
  week: number;
  hours: number;
  status: StatusKey;
  startDate: string;
  endDate: string;
}

export interface Task {
  id: string;
  weekId: string;
  date: string;
  taskName: string;
  projectName: string;
  description?: string;
  hours: number;
}

export interface TaskForm {
  projectName: string;
  taskName: string;
  description: string;
  hours: number;
}