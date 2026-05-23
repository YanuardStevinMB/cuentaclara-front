import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoanServicePort } from '../../../../domain/service/loan-service.port';
import { ContactServicePort } from '../../../../domain/service/contact-service.port';
import { Loan, LoanPayment, LoanSummary, CreateLoanRequest, CreatePaymentRequest } from '../../../../domain/model/loan.model';
import { Contact } from '../../../../domain/model/contact.model';

@Component({
  selector: 'app-loans-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './loans-page.component.html',
})
export class LoansPageComponent implements OnInit {
  private readonly loanService = inject(LoanServicePort);
  private readonly contactService = inject(ContactServicePort);

  loans = signal<Loan[]>([]);
  contacts = signal<Contact[]>([]);
  summary = signal<LoanSummary | null>(null);
  payments = signal<LoanPayment[]>([]);
  isLoading = signal(false);

  // Filters
  filterDirection = signal<string>('');
  filterStatus = signal<string>('');

  // Loan modal
  showLoanModal = signal(false);
  editingLoan = signal<Loan | null>(null);
  loanForm = signal<CreateLoanRequest>({
    contactId: '',
    direction: 'GIVEN',
    title: '',
    amount: 0,
    interestType: 'NONE',
    interestRate: 0,
    expectedTotal: 0,
    loanDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    description: '',
  });

  // Payment modal
  showPaymentModal = signal(false);
  paymentLoanId = signal<string>('');
  paymentForm = signal<CreatePaymentRequest>({
    amount: 0,
    paidOn: new Date().toISOString().split('T')[0],
    paymentMethod: '',
    description: '',
  });

  // Detail
  showDetail = signal(false);
  selectedLoan = signal<Loan | null>(null);

  filteredLoans = computed(() => this.loans());

  ngOnInit(): void {
    this.loadLoans();
    this.loadSummary();
    this.loadContacts();
  }

  loadLoans(): void {
    this.isLoading.set(true);
    const dir = this.filterDirection() || undefined;
    const st = this.filterStatus() || undefined;
    this.loanService.getLoans(0, 50, dir, st).subscribe({
      next: (loans) => { this.loans.set(loans ?? []); this.isLoading.set(false); },
      error: () => this.isLoading.set(false),
    });
  }

  loadSummary(): void {
    this.loanService.getSummary().subscribe({
      next: (s) => this.summary.set(s),
    });
  }

  loadContacts(): void {
    this.contactService.getContacts(undefined, true).subscribe({
      next: (c) => this.contacts.set(c),
    });
  }

  applyFilters(): void {
    this.loadLoans();
  }

  // Loan CRUD
  openCreateLoan(): void {
    this.editingLoan.set(null);
    this.loanForm.set({
      contactId: '',
      direction: 'GIVEN',
      title: '',
      amount: 0,
      interestType: 'NONE',
      interestRate: 0,
      expectedTotal: 0,
      loanDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      description: '',
    });
    this.showLoanModal.set(true);
  }

  editLoan(loan: Loan): void {
    this.editingLoan.set(loan);
    this.loanForm.set({
      contactId: loan.contactId,
      direction: loan.loanDirection,
      title: loan.title,
      amount: loan.principalAmount,
      interestType: loan.interestType,
      interestRate: loan.interestRate,
      expectedTotal: loan.expectedTotalAmount,
      loanDate: loan.loanDate,
      dueDate: loan.dueDate,
      description: loan.description || '',
    });
    this.showLoanModal.set(true);
  }

  saveLoan(): void {
    const form = this.loanForm();
    if (!form.contactId || !form.title || !form.amount || !form.dueDate) return;

    const request: CreateLoanRequest = {
      ...form,
      expectedTotal: form.expectedTotal && form.expectedTotal > 0 ? form.expectedTotal : form.amount,
    };

    const editing = this.editingLoan();
    if (editing) {
      this.loanService.updateLoan(editing.id, request).subscribe({
        next: () => { this.showLoanModal.set(false); this.loadLoans(); this.loadSummary(); },
      });
    } else {
      this.loanService.createLoan(request).subscribe({
        next: () => { this.showLoanModal.set(false); this.loadLoans(); this.loadSummary(); },
      });
    }
  }

  markAsPaid(loan: Loan): void {
    this.loanService.updateStatus(loan.id, 'PAID').subscribe({
      next: () => { this.loadLoans(); this.loadSummary(); },
    });
  }

  cancelLoan(loan: Loan): void {
    this.loanService.updateStatus(loan.id, 'CANCELLED').subscribe({
      next: () => { this.loadLoans(); this.loadSummary(); },
    });
  }

  // Payments
  openPaymentModal(loanId: string): void {
    this.paymentLoanId.set(loanId);
    this.paymentForm.set({
      amount: 0,
      paidOn: new Date().toISOString().split('T')[0],
      paymentMethod: '',
      description: '',
    });
    this.showPaymentModal.set(true);
  }

  savePayment(): void {
    const form = this.paymentForm();
    if (!form.amount) return;
    this.loanService.registerPayment(this.paymentLoanId(), form).subscribe({
      next: () => {
        this.showPaymentModal.set(false);
        this.loadLoans();
        this.loadSummary();
        if (this.selectedLoan()) this.loadPayments(this.paymentLoanId());
      },
    });
  }

  // Detail
  openDetail(loan: Loan): void {
    this.selectedLoan.set(loan);
    this.showDetail.set(true);
    this.loadPayments(loan.id);
  }

  loadPayments(loanId: string): void {
    this.loanService.getPayments(loanId).subscribe({
      next: (p) => this.payments.set(p),
    });
  }

  voidPayment(paymentId: string): void {
    this.loanService.voidPayment(paymentId).subscribe({
      next: () => {
        this.loadPayments(this.selectedLoan()!.id);
        this.loadLoans();
        this.loadSummary();
      },
    });
  }

  closeDetail(): void {
    this.showDetail.set(false);
    this.selectedLoan.set(null);
    this.payments.set([]);
  }

  // Form update helpers
  updateLoanForm(field: string, value: any): void {
    this.loanForm.set({ ...this.loanForm(), [field]: value } as CreateLoanRequest);
  }

  updatePaymentForm(field: string, value: any): void {
    this.paymentForm.set({ ...this.paymentForm(), [field]: value } as CreatePaymentRequest);
  }

  // Helpers
  getStatusLabel(status: string): string {
    const map: Record<string, string> = { ACTIVE: 'Activo', OVERDUE: 'Vencido', PAID: 'Pagado', CANCELLED: 'Cancelado' };
    return map[status] || status;
  }

  getStatusColor(status: string): string {
    const map: Record<string, string> = {
      ACTIVE: 'bg-blue-100 text-blue-700',
      OVERDUE: 'bg-red-100 text-red-700',
      PAID: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-gray-100 text-gray-500',
    };
    return map[status] || 'bg-gray-100 text-gray-500';
  }

  getDirectionLabel(dir: string): string {
    return dir === 'GIVEN' ? 'Prestado' : 'Recibido';
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount);
  }

  getProgress(loan: Loan): number {
    if (!loan.expectedTotalAmount) return 0;
    return Math.min(100, Math.round((loan.paidAmount / loan.expectedTotalAmount) * 100));
  }
}
