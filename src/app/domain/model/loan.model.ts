export interface Loan {
  id: string;
  contactId: string;
  userId: string;
  loanDirection: 'GIVEN' | 'RECEIVED';
  status: 'ACTIVE' | 'OVERDUE' | 'PAID' | 'CANCELLED' | 'ARCHIVED';
  title: string;
  principalAmount: number;
  interestType: 'NONE' | 'FIXED' | 'PERCENTAGE';
  interestRate: number;
  expectedTotalAmount: number;
  loanDate: string;
  dueDate: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  contactName: string;
  paidAmount: number;
  remainingAmount: number;
}

export interface LoanPayment {
  id: string;
  loanId: string;
  userId: string;
  amount: number;
  paidOn: string;
  paymentMethod: string;
  description: string;
  status: 'ACTIVE' | 'VOIDED';
  createdAt: string;
  updatedAt: string;
}

export interface LoanSummary {
  totalGiven: number;
  totalReceived: number;
  balance: number;
  activeLoansCount: number;
  overdueLoansCount: number;
}

export interface CreateLoanRequest {
  contactId: string;
  direction: 'GIVEN' | 'RECEIVED';
  title: string;
  amount: number;
  interestType?: string;
  interestRate?: number;
  expectedTotal?: number;
  loanDate?: string;
  dueDate: string;
  description?: string;
}

export interface CreatePaymentRequest {
  amount: number;
  paidOn?: string;
  paymentMethod?: string;
  description?: string;
}
