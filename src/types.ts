export enum BusinessType {
  CREATIVE = 'creative',
  RETAIL = 'retail',
}

export interface Business {
  id: string;
  name: string;
  type: BusinessType;
  description: string;
}

export enum PostStatus {
  DRAFT = 'draft',
  SCHEDULED = 'scheduled',
  PUBLISHED = 'published',
}

export interface Post {
  id: string;
  businessId: string;
  content: string;
  status: PostStatus;
  scheduledAt: string;
  platforms: string[];
  imageUrl?: string;
  aiPrompt?: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
}

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  businessId: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
  description: string;
  authorId: string;
}

export interface InventoryItem {
  id: string;
  businessId: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
}

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  DONE = 'done',
}

export interface Task {
  id: string;
  businessId: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate: string;
  authorId: string;
}
