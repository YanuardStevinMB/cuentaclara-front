export interface DashboardSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  activeLoansGiven: number;
  activeLoansReceived: number;
  overdueDebts: number;
}

export interface MonthlyFlow {
  month: string;
  income: number;
  expenses: number;
}

export interface ExpenseByCategory {
  category: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface UpcomingPayment {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  status: string;
  category: string;
}

export interface DashboardAlert {
  type: string;
  title: string;
  description: string;
  severity: string;
  actionUrl?: string;
}
