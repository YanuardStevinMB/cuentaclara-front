export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  periodMonth: number;
  periodYear: number;
  limitAmount: number;
  alertThresholdPercent: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  spentAmount: number;
  remainingAmount: number;
  percentUsed: number;
}

export interface BudgetSummary {
  totalBudgeted: number;
  totalSpent: number;
  totalRemaining: number;
  activeBudgetsCount: number;
  exceededCount: number;
  nearLimitCount: number;
}

export interface CreateBudgetRequest {
  categoryId: string;
  month: number;
  year: number;
  limitAmount: number;
  alertThreshold?: number;
}

export interface UpdateBudgetRequest {
  limitAmount: number;
  alertThreshold?: number;
}
