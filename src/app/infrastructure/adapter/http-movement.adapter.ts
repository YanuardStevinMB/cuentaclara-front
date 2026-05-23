import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MovementServicePort } from '../../domain/service/movement-service.port';
import {
  Movement,
  MovementPage,
  MovementSummary,
  MovementFilter,
  MovementRequest,
  Category,
  CategoryRequest,
} from '../../domain/model/movement.model';
import { environment } from '../../../environments/environment';

@Injectable()
export class HttpMovementAdapter extends MovementServicePort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api`;

  getMovements(filter: MovementFilter): Observable<MovementPage> {
    let params = new HttpParams()
      .set('page', filter.page.toString())
      .set('size', filter.size.toString());

    if (filter.type) params = params.set('type', filter.type);
    if (filter.scope) params = params.set('scope', filter.scope);
    if (filter.categoryId) params = params.set('categoryId', filter.categoryId);
    if (filter.dateFrom) params = params.set('dateFrom', filter.dateFrom);
    if (filter.dateTo) params = params.set('dateTo', filter.dateTo);

    return this.http.get<MovementPage>(`${this.baseUrl}/movements`, { params });
  }

  getSummary(filter: Partial<MovementFilter>): Observable<MovementSummary> {
    let params = new HttpParams();
    if (filter.type) params = params.set('type', filter.type);
    if (filter.scope) params = params.set('scope', filter.scope);
    if (filter.categoryId) params = params.set('categoryId', filter.categoryId);
    if (filter.dateFrom) params = params.set('dateFrom', filter.dateFrom);
    if (filter.dateTo) params = params.set('dateTo', filter.dateTo);

    return this.http.get<MovementSummary>(`${this.baseUrl}/movements/summary`, { params });
  }

  createMovement(request: MovementRequest): Observable<Movement> {
    return this.http.post<Movement>(`${this.baseUrl}/movements`, request);
  }

  updateMovement(id: string, request: MovementRequest): Observable<Movement> {
    return this.http.put<Movement>(`${this.baseUrl}/movements/${id}`, request);
  }

  deleteMovement(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/movements/${id}`);
  }

  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  createCategory(request: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(`${this.baseUrl}/categories`, request);
  }

  updateCategory(id: string, request: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/categories/${id}`, request);
  }

  toggleCategoryStatus(id: string, active: boolean): Observable<void> {
    return this.http.patch<void>(`${this.baseUrl}/categories/${id}/status`, { active });
  }
}
