import { Injectable, inject, signal, computed } from '@angular/core';
import { LoanServicePort } from '../../../domain/service/loan-service.port';
import { ContactServicePort } from '../../../domain/service/contact-service.port';
import { Loan, LoanPayment, LoanSummary, CreateLoanRequest, CreatePaymentRequest } from '../../../domain/model/loan.model';
import { Contact } from '../../../domain/model/contact.model';

/**
 * LoansPresenter
 * 
 * Responsible for:
 * - Managing loan UI state (signals)
 * - Derived state (computed)
 * - Orchestrating UseCase calls
 * - Transforming data for presentation
 * 
 * Injects:
 * - LoanServicePort (UseCase abstraction)
 * - ContactServicePort (UseCase abstraction)
 */
@Injectable({
  providedIn: 'root'
})
export class LoansPresenter {
  private readonly loanService = inject(LoanServicePort);
  private readonly contactService = inject(ContactServicePort);

  // ===== STATE SIGNALS =====

  readonly loans = signal<Loan[]>([]);
  readonly contacts = signal<Contact[]>([]);
  readonly summary = signal<LoanSummary | null>(null);
  readonly selectedLoan = signal<Loan | null>(null);
  readonly payments = signal<LoanPayment[]>([]);

  readonly isLoading = signal(false);
  readonly isCreating = signal(false);
  readonly isUpdating = signal(false);
  readonly isPaymentRegistering = signal(false);
  readonly error = signal<string | null>(null);

  // Filters
  readonly filterDirection = signal<'GIVEN' | 'RECEIVED' | ''>('GIVEN');
  readonly filterStatus = signal<string>('');
  readonly currentPage = signal(0);
  readonly pageSize = signal(20);

  // Modal states
  readonly showLoanModal = signal(false);
  readonly showPaymentModal = signal(false);
  readonly showDetailModal = signal(false);

  // Form states
  readonly editingLoanId = signal<string | null>(null);

  // ===== COMPUTED STATE =====

  readonly filteredLoans = computed(() => {
    const loansArray = this.loans();
    const direction = this.filterDirection();
    const status = this.filterStatus();

    return loansArray.filter(loan => {
      const directionMatch = !direction || loan.loanDirection === direction;
      const statusMatch = !status || loan.status === status;
      return directionMatch && statusMatch;
    });
  });

  readonly totalPending = computed(() => {
    return this.filteredLoans().reduce((sum, loan) => sum + (loan.remainingAmount || 0), 0);
  });

  readonly activeLoansCount = computed(() => {
    return this.filteredLoans().filter(l => l.status === 'ACTIVE' || l.status === 'OVERDUE').length;
  });

  readonly overdueLoansCount = computed(() => {
    return this.filteredLoans().filter(l => l.status === 'OVERDUE').length;
  });

  readonly isEditingExistingLoan = computed(() => this.editingLoanId() !== null);

  // ===== PUBLIC METHODS =====

  loadLoans(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.loanService
      .getLoans(
        this.currentPage(),
        this.pageSize(),
        this.filterDirection() || undefined,
        this.filterStatus() || undefined
      )
      .subscribe({
        next: (loans) => {
          this.loans.set(loans);
          this.isLoading.set(false);
        },
        error: (err) => {
          this.error.set('Failed to load loans');
          this.isLoading.set(false);
          console.error('Load loans error:', err);
        }
      });
  }

  loadContacts(): void {
    this.contactService.getContacts().subscribe({
      next: (contacts) => this.contacts.set(contacts),
      error: (err) => console.error('Load contacts error:', err)
    });
  }

  loadSummary(): void {
    this.loanService.getSummary().subscribe({
      next: (summary) => this.summary.set(summary),
      error: (err) => console.error('Load summary error:', err)
    });
  }

  loadLoanDetail(loanId: string): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.loanService.getLoanById(loanId).subscribe({
      next: (loan) => {
        this.selectedLoan.set(loan);
        this.loadPayments(loanId);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load loan detail');
        this.isLoading.set(false);
        console.error('Load loan detail error:', err);
      }
    });
  }

  loadPayments(loanId: string): void {
    this.loanService.getPayments(loanId).subscribe({
      next: (payments) => this.payments.set(payments),
      error: (err) => console.error('Load payments error:', err)
    });
  }

  createLoan(request: CreateLoanRequest): void {
    this.isCreating.set(true);
    this.error.set(null);

    this.loanService.createLoan(request).subscribe({
      next: (loan) => {
        this.loans.update(loans => [...loans, loan]);
        this.closeLoanModal();
        this.isCreating.set(false);
      },
      error: (err) => {
        this.error.set('Failed to create loan');
        this.isCreating.set(false);
        console.error('Create loan error:', err);
      }
    });
  }

  updateLoan(loanId: string, request: Partial<CreateLoanRequest>): void {
    this.isUpdating.set(true);
    this.error.set(null);

    this.loanService.updateLoan(loanId, request).subscribe({
      next: (updatedLoan) => {
        this.loans.update(loans =>
          loans.map(l => l.id === loanId ? updatedLoan : l)
        );
        this.selectedLoan.set(updatedLoan);
        this.closeLoanModal();
        this.isUpdating.set(false);
      },
      error: (err) => {
        this.error.set('Failed to update loan');
        this.isUpdating.set(false);
        console.error('Update loan error:', err);
      }
    });
  }

  registerPayment(loanId: string, request: CreatePaymentRequest): void {
    this.isPaymentRegistering.set(true);
    this.error.set(null);

    this.loanService.registerPayment(loanId, request).subscribe({
      next: () => {
        // Reload loan detail and payments
        this.loadLoanDetail(loanId);
        this.loadSummary();
        this.closePaymentModal();
        this.isPaymentRegistering.set(false);
      },
      error: (err) => {
        this.error.set('Failed to register payment');
        this.isPaymentRegistering.set(false);
        console.error('Register payment error:', err);
      }
    });
  }

  archiveLoan(loanId: string): void {
    this.isUpdating.set(true);
    this.error.set(null);

    this.loanService.updateStatus(loanId, 'ARCHIVED').subscribe({
      next: () => {
        this.loans.update(loans =>
          loans.map(l =>
            l.id === loanId ? { ...l, status: 'ARCHIVED' } : l
          )
        );
        this.isUpdating.set(false);
      },
      error: (err) => {
        this.error.set('Failed to archive loan');
        this.isUpdating.set(false);
        console.error('Archive loan error:', err);
      }
    });
  }

  voidPayment(paymentId: string): void {
    this.error.set(null);

    this.loanService.voidPayment(paymentId).subscribe({
      next: () => {
        if (this.selectedLoan()) {
          this.loadPayments(this.selectedLoan()!.id);
          this.loadLoanDetail(this.selectedLoan()!.id);
        }
      },
      error: (err) => {
        this.error.set('Failed to void payment');
        console.error('Void payment error:', err);
      }
    });
  }

  // ===== MODAL MANAGEMENT =====

  openLoanModal(): void {
    this.editingLoanId.set(null);
    this.showLoanModal.set(true);
  }

  editLoan(loan: Loan): void {
    this.editingLoanId.set(loan.id);
    this.showLoanModal.set(true);
  }

  closeLoanModal(): void {
    this.showLoanModal.set(false);
    this.editingLoanId.set(null);
  }

  openPaymentModal(loan: Loan): void {
    this.selectedLoan.set(loan);
    this.showPaymentModal.set(true);
  }

  closePaymentModal(): void {
    this.showPaymentModal.set(false);
  }

  openDetailModal(loan: Loan): void {
    this.selectedLoan.set(loan);
    this.loadLoanDetail(loan.id);
    this.showDetailModal.set(true);
  }

  closeDetailModal(): void {
    this.showDetailModal.set(false);
    this.selectedLoan.set(null);
  }

  // ===== FILTER MANAGEMENT =====

  setDirection(direction: 'GIVEN' | 'RECEIVED' | ''): void {
    this.filterDirection.set(direction);
    this.currentPage.set(0);
  }

  setStatus(status: string): void {
    this.filterStatus.set(status);
    this.currentPage.set(0);
  }

  resetFilters(): void {
    this.filterDirection.set('GIVEN');
    this.filterStatus.set('');
    this.currentPage.set(0);
  }

  nextPage(): void {
    this.currentPage.update(p => p + 1);
    this.loadLoans();
  }

  previousPage(): void {
    if (this.currentPage() > 0) {
      this.currentPage.update(p => p - 1);
      this.loadLoans();
    }
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadLoans();
  }
}
