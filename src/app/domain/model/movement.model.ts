export interface Movement {
  id: string;
  userId: string;
  categoryId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  movementDate: string;
  scope: 'PERSONAL' | 'BUSINESS';
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  categoryName: string;
  categoryColor: string;
  categoryIcon: string;
}

export interface MovementPage {
  content: Movement[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface MovementSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

export interface MovementFilter {
  type?: 'INCOME' | 'EXPENSE';
  scope?: 'PERSONAL' | 'BUSINESS';
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  page: number;
  size: number;
}

export interface MovementRequest {
  categoryId: string;
  type: 'INCOME' | 'EXPENSE';
  amount: number;
  description: string;
  movementDate: string;
  scope: 'PERSONAL' | 'BUSINESS';
  paymentMethod?: string;
}

export interface Category {
  id: string;
  userId: string | null;
  name: string;
  type: 'INCOME' | 'EXPENSE';
  icon: string;
  color: string;
  system: boolean;
  active: boolean;
}

export interface CategoryRequest {
  name: string;
  type: 'INCOME' | 'EXPENSE';
  icon: string;
  color: string;
}
