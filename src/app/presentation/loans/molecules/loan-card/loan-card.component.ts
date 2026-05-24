import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Loan } from '../../../../domain/model/loan.model';
import { LoanStatusBadgeComponent } from '../../../shared/atoms/loan-status-badge/loan-status-badge.component';
import { ProgressBarComponent } from '../../../shared/atoms/progress-bar/progress-bar.component';

/**
 * LoanCard - Molecule
 * 
 * Displays a loan in card format (used for mobile/responsive layouts)
 * 
 * Properties:
 * - loan: The loan data
 * 
 * Outputs:
 * - clicked: Emitted when user clicks on the card
 * - editClicked: Emitted when user clicks edit button
 * - archiveClicked: Emitted when user clicks archive button
 * 
 * Can use Atoms but no business logic, no domain dependencies
 */
@Component({
  selector: 'app-loan-card',
  standalone: true,
  imports: [CommonModule, LoanStatusBadgeComponent, ProgressBarComponent],
  template: `
    <div class="card" (click)="onCardClick()">
      <div class="card-header">
        <div class="header-info">
          <h3 class="title">{{ loan.title }}</h3>
          <p class="contact">{{ loan.contactName }}</p>
        </div>
        <app-loan-status-badge [status]="loan.status"></app-loan-status-badge>
      </div>

      <div class="card-body">
        <div class="amount-section">
          <div class="amount-item">
            <span class="label">Principal</span>
            <span class="value">{{ formatCurrency(loan.principalAmount) }}</span>
          </div>
          @if (loan.interestType !== 'NONE') {
            <div class="amount-item">
              <span class="label">Interés</span>
              <span class="value">{{ formatCurrency(loan.interestRate || 0) }}</span>
            </div>
          }
          <div class="amount-item highlight">
            <span class="label">Total esperado</span>
            <span class="value">{{ formatCurrency(loan.expectedTotalAmount) }}</span>
          </div>
        </div>

        <app-progress-bar 
          [percentage]="calculateProgress()"
          [label]="'Pagado: ' + formatCurrency(loan.paidAmount) + ' / ' + formatCurrency(loan.expectedTotalAmount)">
        </app-progress-bar>

        <div class="dates-section">
          @if (loan.loanDate) {
            <div class="date-item">
              <span class="label">Fecha préstamo</span>
              <span class="value">{{ formatDate(loan.loanDate) }}</span>
            </div>
          }
          @if (loan.dueDate) {
            <div class="date-item">
              <span class="label">Vencimiento</span>
              <span class="value">{{ formatDate(loan.dueDate) }}</span>
            </div>
          }
        </div>
      </div>

      <div class="card-actions">
        <button class="btn-secondary" (click)="onEditClick($event)">Editar</button>
        <button class="btn-danger" (click)="onArchiveClick($event)">Archivar</button>
      </div>
    </div>
  `,
  styles: [`
    .card {
      background: white;
      border-radius: 0.5rem;
      border: 1px solid #e5e7eb;
      padding: 1rem;
      margin-bottom: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .card:hover {
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      border-color: #d1d5db;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      border-bottom: 1px solid #f3f4f6;
      padding-bottom: 1rem;
    }

    .header-info {
      flex: 1;
    }

    .title {
      font-size: 1.125rem;
      font-weight: 600;
      color: #1f2937;
      margin: 0;
    }

    .contact {
      font-size: 0.875rem;
      color: #6b7280;
      margin: 0.25rem 0 0 0;
    }

    .card-body {
      margin-bottom: 1rem;
    }

    .amount-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .amount-item {
      display: flex;
      flex-direction: column;
    }

    .amount-item.highlight {
      background-color: #f0f9ff;
      padding: 0.5rem;
      border-radius: 0.25rem;
      grid-column: 1 / -1;
    }

    .label {
      font-size: 0.75rem;
      color: #6b7280;
      text-transform: uppercase;
      margin-bottom: 0.25rem;
      font-weight: 500;
    }

    .value {
      font-size: 1rem;
      font-weight: 600;
      color: #1f2937;
    }

    .dates-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #f3f4f6;
    }

    .date-item {
      display: flex;
      flex-direction: column;
    }

    .card-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .btn-secondary, .btn-danger {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-secondary {
      background-color: #f3f4f6;
      color: #374151;
    }

    .btn-secondary:hover {
      background-color: #e5e7eb;
    }

    .btn-danger {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .btn-danger:hover {
      background-color: #fecaca;
    }
  `]
})
export class LoanCardComponent {
  @Input() loan!: Loan;
  @Output() clicked = new EventEmitter<void>();
  @Output() editClicked = new EventEmitter<void>();
  @Output() archiveClicked = new EventEmitter<void>();

  onCardClick(): void {
    this.clicked.emit();
  }

  onEditClick(event: Event): void {
    event.stopPropagation();
    this.editClicked.emit();
  }

  onArchiveClick(event: Event): void {
    event.stopPropagation();
    this.archiveClicked.emit();
  }

  calculateProgress(): number {
    if (this.loan.expectedTotalAmount === 0) return 0;
    const progress = (this.loan.paidAmount / this.loan.expectedTotalAmount) * 100;
    return Math.min(Math.round(progress), 100);
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP'
    }).format(value);
  }

  formatDate(dateStr: string): string {
    return new Intl.DateTimeFormat('es-ES').format(new Date(dateStr));
  }
}
