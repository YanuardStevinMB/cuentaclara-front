import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type LoanStatusType = 'ACTIVE' | 'OVERDUE' | 'PAID' | 'CANCELLED' | 'ARCHIVED';

/**
 * LoanStatusBadge - Atom
 * 
 * Displays status badge with appropriate colors and labels
 * 
 * Properties:
 * - status: The loan status type
 * 
 * No business logic, no domain dependencies
 */
@Component({
  selector: 'app-loan-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [ngClass]="getStatusClass()">
      {{ getStatusLabel() }}
    </span>
  `,
  styles: [`
    span {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      font-weight: 500;
    }

    :host ::ng-deep .status-active {
      background-color: #dcfce7;
      color: #166534;
    }

    :host ::ng-deep .status-overdue {
      background-color: #fee2e2;
      color: #991b1b;
    }

    :host ::ng-deep .status-paid {
      background-color: #dbeafe;
      color: #0c2d6b;
    }

    :host ::ng-deep .status-cancelled {
      background-color: #f3f4f6;
      color: #374151;
    }

    :host ::ng-deep .status-archived {
      background-color: #e5e7eb;
      color: #4b5563;
    }
  `]
})
export class LoanStatusBadgeComponent {
  @Input() status: LoanStatusType = 'ACTIVE';

  getStatusClass(): string {
    const statusMap: Record<LoanStatusType, string> = {
      'ACTIVE': 'status-active',
      'OVERDUE': 'status-overdue',
      'PAID': 'status-paid',
      'CANCELLED': 'status-cancelled',
      'ARCHIVED': 'status-archived'
    };
    return statusMap[this.status];
  }

  getStatusLabel(): string {
    const labelMap: Record<LoanStatusType, string> = {
      'ACTIVE': 'Activo',
      'OVERDUE': 'Vencido',
      'PAID': 'Pagado',
      'CANCELLED': 'Cancelado',
      'ARCHIVED': 'Archivado'
    };
    return labelMap[this.status];
  }
}
