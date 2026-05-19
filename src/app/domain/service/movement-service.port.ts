import { Observable } from 'rxjs';
import {
  Movement,
  MovementPage,
  MovementSummary,
  MovementFilter,
  MovementRequest,
  Category,
  CategoryRequest,
} from '../model/movement.model';

export abstract class MovementServicePort {
  abstract getMovements(filter: MovementFilter): Observable<MovementPage>;
  abstract getSummary(filter: Partial<MovementFilter>): Observable<MovementSummary>;
  abstract createMovement(request: MovementRequest): Observable<Movement>;
  abstract updateMovement(id: string, request: MovementRequest): Observable<Movement>;
  abstract deleteMovement(id: string): Observable<void>;
  abstract getCategories(): Observable<Category[]>;
  abstract createCategory(request: CategoryRequest): Observable<Category>;
  abstract updateCategory(id: string, request: CategoryRequest): Observable<Category>;
  abstract toggleCategoryStatus(id: string, active: boolean): Observable<void>;
}
