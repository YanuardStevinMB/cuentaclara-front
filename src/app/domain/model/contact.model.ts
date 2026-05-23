export interface Contact {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  notes: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  activeLoansCount: number;
  totalLoansCount: number;
}

export interface ContactRequest {
  fullName: string;
  phone: string;
  email: string;
  notes: string;
}

export interface FinancialHistoryItem {
  loanId: string;
  title: string;
  direction: 'GIVEN' | 'RECEIVED';
  status: 'ACTIVE' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  principalAmount: number;
  paidAmount: number;
  loanDate: string;
  dueDate: string;
}
