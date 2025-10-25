export interface Project {
  id: string;
  name: string;
  inn: string;
  service: string;
  manager: string;
  stage: ProjectStage;
  description: string;
  finances: Finance[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

export interface Finance {
  period: string;
  revenue: number;
  costs: number;
  paymentType: string;
}

export enum ProjectStage {
  NEW = 'new',
  IN_PROGRESS = 'in_progress',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export enum UserRole {
  ADMIN = 'admin',
  ANALYST = 'analyst',
  USER = 'user'
}

export interface DashboardStats {
  totalProjects: number;
  totalRevenue: number;
  projectsByStage: { stage: string; count: number }[];
  managerStats: { manager: string; projects: number; revenue: number }[];
  averageStageTime: number;
}