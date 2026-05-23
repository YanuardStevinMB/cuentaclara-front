import { Observable } from 'rxjs';
import { Budget, BudgetSummary, CreateBudgetRequest, UpdateBudgetRequest } from '../model/budget.model';

export abstract class BudgetServicePort {
  abstract getBudgets(month?: number, year?: number): Observable<Budget[]>;
  abstract createBudget(request: CreateBudgetRequest): Observable<Budget>;
  abstract updateBudget(id: string, request: UpdateBudgetRequest): Observable<Budget>;
  abstract toggleStatus(id: string, active: boolean): Observable<void>;
  abstract getSummary(month?: number, year?: number): Observable<BudgetSummary>;
}
