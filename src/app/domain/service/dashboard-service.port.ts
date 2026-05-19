import { Observable } from 'rxjs';
import {
  DashboardSummary,
  MonthlyFlow,
  ExpenseByCategory,
  UpcomingPayment,
  DashboardAlert,
} from '../model/dashboard.model';

export abstract class DashboardServicePort {
  abstract getSummary(): Observable<DashboardSummary>;
  abstract getMonthlyFlow(months?: number): Observable<MonthlyFlow[]>;
  abstract getExpensesByCategory(): Observable<ExpenseByCategory[]>;
  abstract getUpcomingPayments(): Observable<UpcomingPayment[]>;
  abstract getAlerts(): Observable<DashboardAlert[]>;
}
