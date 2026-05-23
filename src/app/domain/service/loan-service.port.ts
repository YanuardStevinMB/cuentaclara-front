import { Observable } from 'rxjs';
import { Loan, LoanPayment, LoanSummary, CreateLoanRequest, CreatePaymentRequest } from '../model/loan.model';

export abstract class LoanServicePort {
  abstract getLoans(page?: number, size?: number, direction?: string, status?: string): Observable<Loan[]>;
  abstract getLoanById(id: string): Observable<Loan>;
  abstract createLoan(request: CreateLoanRequest): Observable<Loan>;
  abstract updateLoan(id: string, request: Partial<CreateLoanRequest>): Observable<Loan>;
  abstract updateStatus(id: string, status: string): Observable<void>;
  abstract getSummary(): Observable<LoanSummary>;
  abstract registerPayment(loanId: string, request: CreatePaymentRequest): Observable<LoanPayment>;
  abstract getPayments(loanId: string): Observable<LoanPayment[]>;
  abstract voidPayment(paymentId: string): Observable<void>;
}
