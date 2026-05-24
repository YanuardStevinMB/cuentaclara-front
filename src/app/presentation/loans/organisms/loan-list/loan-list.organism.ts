import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Loan } from '../../../../domain/model/loan.model';
import { LoanCardComponent } from '../../molecules/loan-card/loan-card.component';
import { LoanStatusBadgeComponent } from '../../../shared/atoms/loan-status-badge/loan-status-badge.component';

/**
 * LoanListOrganism
 * 
 * Displays loans as cards (mobile) or table (desktop)
 * Handles responsive layout
 * 
 * Properties:
 * - loans: Array of loans to display
 * - isLoading: Loading state
 * - viewMode: 'card' or 'table'
 * 
 * Outputs:
 * - loanSelected: When user clicks on a loan
 * - editLoan: When user clicks edit
 * - archiveLoan: When user clicks archive
 * 
 * Uses Molecules but no business logic
 */
@Component({
  selector: 'app-loan-list-organism',
  standalone: true,
  imports: [CommonModule, FormsModule, LoanCardComponent, LoanStatusBadgeComponent],
  template: `
    @if (isLoading) {
      <div class="loading">Cargando préstamos...</div>
    } @else if (loans.length === 0) {
      <div class="empty-state">
        <p>No hay préstamos para mostrar</p>
      </div>
    } @else if (viewMode === 'card') {
      <div class="cards-container">
        @for (loan of loans; track loan.id) {
          <app-loan-card 
            [loan]="loan"
            (clicked)="onLoanSelected(loan)"
            (editClicked)="onEditLoan(loan)"
            (archiveClicked)="onArchiveLoan(loan)">
          </app-loan-card>
        }
      </div>
    } @else {
      <div class="table-container">
        <table class="loans-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Contacto</th>
              <th>Monto Principal</th>
              <th>Pagado</th>
              <th>Pendiente</th>
              <th>Estado</th>
              <th>Vencimiento</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (loan of loans; track loan.id) {
              <tr>
                <td>{{ loan.title }}</td>
                <td>{{ loan.contactName }}</td>
                <td>{{ formatCurrency(loan.principalAmount) }}</td>
                <td>{{ formatCurrency(loan.paidAmount) }}</td>
                <td>{{ formatCurrency(loan.remainingAmount) }}</td>
                <td>
                  <app-loan-status-badge [status]="loan.status"></app-loan-status-badge>
                </td>
                <td>{{ formatDate(loan.dueDate) }}</td>
                <td>
                  <button (click)="onLoanSelected(loan)" class="btn-view">Ver</button>
                  <button (click)="onEditLoan(loan)" class="btn-edit">Editar</button>
                  <button (click)="onArchiveLoan(loan)" class="btn-archive">Archivar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .loading, .empty-state {
      padding: 2rem;
      text-align: center;
      color: #6b7280;
    }

    .cards-container {
      display: flex;
      flex-direction: column;
    }

    .table-container {
      overflow-x: auto;
    }

    .loans-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
    }

    .loans-table thead {
      background-color: #f9fafb;
      border-bottom: 2px solid #e5e7eb;
    }

    .loans-table th {
      padding: 0.75rem 1rem;
      text-align: left;
      font-weight: 600;
      color: #374151;
      font-size: 0.875rem;
      text-transform: uppercase;
    }

    .loans-table td {
      padding: 1rem;
      border-bottom: 1px solid #e5e7eb;
      color: #1f2937;
    }

    .loans-table tbody tr:hover {
      background-color: #f9fafb;
    }

    .btn-view, .btn-edit, .btn-archive {
      padding: 0.375rem 0.75rem;
      margin-right: 0.25rem;
      border: none;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-view {
      background-color: #dbeafe;
      color: #0c2d6b;
    }

    .btn-view:hover {
      background-color: #bfdbfe;
    }

    .btn-edit {
      background-color: #fef3c7;
      color: #92400e;
    }

    .btn-edit:hover {
      background-color: #fde68a;
    }

    .btn-archive {
      background-color: #e5e7eb;
      color: #374151;
    }

    .btn-archive:hover {
      background-color: #d1d5db;
    }
  `]
})
export class LoanListOrganismComponent {
  @Input() loans: Loan[] = [];
  @Input() isLoading = false;
  @Input() viewMode: 'card' | 'table' = 'card';

  @Output() loanSelected = new EventEmitter<Loan>();
  @Output() editLoan = new EventEmitter<Loan>();
  @Output() archiveLoan = new EventEmitter<Loan>();

  onLoanSelected(loan: Loan): void {
    this.loanSelected.emit(loan);
  }

  onEditLoan(loan: Loan): void {
    this.editLoan.emit(loan);
  }

  onArchiveLoan(loan: Loan): void {
    this.archiveLoan.emit(loan);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP'
    }).format(value);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Intl.DateTimeFormat('es-ES').format(new Date(dateStr));
  }
}
