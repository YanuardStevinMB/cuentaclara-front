import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoanServicePort } from '../../domain/service/loan-service.port';
import { Loan, LoanPayment, LoanSummary, CreateLoanRequest, CreatePaymentRequest } from '../../domain/model/loan.model';
import { environment } from '../../../environments/environment';

@Injectable()
export class HttpLoanAdapter extends LoanServicePort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/loans`;

  getLoans(page = 0, size = 20, direction?: string, status?: string): Observable<Loan[]> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (direction) params = params.set('direction', direction);
    if (status) params = params.set('status', status);
    return this.http.get<Loan[]>(this.baseUrl, { params });
  }

  getLoanById(id: string): Observable<Loan> {
    return this.http.get<Loan>(`${this.baseUrl}/${id}`);
  }

  createLoan(request: CreateLoanRequest): Observable<Loan> {
    return this.http.post<Loan>(this.baseUrl, request);
  }

  updateLoan(id: string, request: Partial<CreateLoanRequest>): Observable<Loan> {
    return this.http.put<Loan>(`${this.baseUrl}/${id}`, request);
  }

  updateStatus(id: string, status: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/${id}/status`, { status });
  }

  getSummary(): Observable<LoanSummary> {
    return this.http.get<LoanSummary>(`${this.baseUrl}/summary`);
  }

  registerPayment(loanId: string, request: CreatePaymentRequest): Observable<LoanPayment> {
    return this.http.post<LoanPayment>(`${this.baseUrl}/${loanId}/payments`, request);
  }

  getPayments(loanId: string): Observable<LoanPayment[]> {
    return this.http.get<LoanPayment[]>(`${this.baseUrl}/${loanId}/payments`);
  }

  voidPayment(paymentId: string): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/payments/${paymentId}/void`, {});
  }
}
