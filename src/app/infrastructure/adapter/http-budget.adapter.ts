import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BudgetServicePort } from '../../domain/service/budget-service.port';
import { Budget, BudgetSummary, CreateBudgetRequest, UpdateBudgetRequest } from '../../domain/model/budget.model';

@Injectable()
export class HttpBudgetAdapter extends BudgetServicePort {
  private readonly url = `${environment.apiUrl}/api/budgets`;

  constructor(private http: HttpClient) {
    super();
  }

  getBudgets(month?: number, year?: number): Observable<Budget[]> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);
    if (year) params = params.set('year', year);
    return this.http.get<Budget[]>(this.url, { params });
  }

  createBudget(request: CreateBudgetRequest): Observable<Budget> {
    return this.http.post<Budget>(this.url, request);
  }

  updateBudget(id: string, request: UpdateBudgetRequest): Observable<Budget> {
    return this.http.put<Budget>(`${this.url}/${id}`, request);
  }

  toggleStatus(id: string, active: boolean): Observable<void> {
    return this.http.patch<void>(`${this.url}/${id}/status`, { active });
  }

  getSummary(month?: number, year?: number): Observable<BudgetSummary> {
    let params = new HttpParams();
    if (month) params = params.set('month', month);
    if (year) params = params.set('year', year);
    return this.http.get<BudgetSummary>(`${this.url}/summary`, { params });
  }
}
