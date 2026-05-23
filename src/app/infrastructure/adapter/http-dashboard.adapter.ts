import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardServicePort } from '../../domain/service/dashboard-service.port';
import {
  DashboardSummary,
  MonthlyFlow,
  ExpenseByCategory,
  UpcomingPayment,
  DashboardAlert,
} from '../../domain/model/dashboard.model';
import { environment } from '../../../environments/environment';

@Injectable()
export class HttpDashboardAdapter extends DashboardServicePort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/dashboard`;

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.baseUrl}/summary`);
  }

  getMonthlyFlow(months = 6): Observable<MonthlyFlow[]> {
    return this.http.get<MonthlyFlow[]>(`${this.baseUrl}/monthly-flow?months=${months}`);
  }

  getExpensesByCategory(): Observable<ExpenseByCategory[]> {
    return this.http.get<ExpenseByCategory[]>(`${this.baseUrl}/expenses-by-category`);
  }

  getUpcomingPayments(): Observable<UpcomingPayment[]> {
    return this.http.get<UpcomingPayment[]>(`${this.baseUrl}/upcoming-payments`);
  }

  getAlerts(): Observable<DashboardAlert[]> {
    return this.http.get<DashboardAlert[]>(`${this.baseUrl}/alerts`);
  }
}
