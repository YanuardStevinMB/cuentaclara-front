import { Component, Input, Output, EventEmitter, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Loan, CreateLoanRequest } from '../../../../domain/model/loan.model';
import { Contact } from '../../../../domain/model/contact.model';

/**
 * LoanFormOrganism
 * 
 * Form for creating or editing loans
 * Handles conditional fields based on interest type
 * 
 * Properties:
 * - contacts: List of available contacts
 * - editingLoan: Loan to edit (null for create)
 * - isLoading: Loading state
 * 
 * Outputs:
 * - submit: Emits form data when valid
 * - cancel: Emits when user cancels
 * 
 * Uses molecules but no UseCase injection
 */
@Component({
  selector: 'app-loan-form-organism',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div class="form-group">
        <label for="contactId">Contacto *</label>
        <select id="contactId" formControlName="contactId" required>
          <option value="">Selecciona un contacto</option>
          @for (contact of contacts; track contact.id) {
            <option [value]="contact.id">{{ contact.fullName }}</option>
          }
        </select>
        @if (form.get('contactId')?.invalid && form.get('contactId')?.touched) {
          <span class="error">Contacto es requerido</span>
        }
      </div>

      <div class="form-group">
        <label for="title">Título del Préstamo *</label>
        <input 
          id="title" 
          type="text" 
          formControlName="title" 
          placeholder="ej: Dinero prestado a Juan"
          required>
        @if (form.get('title')?.invalid && form.get('title')?.touched) {
          <span class="error">Título es requerido</span>
        }
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="amount">Monto Principal *</label>
          <input 
            id="amount" 
            type="number" 
            formControlName="amount" 
            placeholder="0.00"
            step="0.01"
            required>
          @if (form.get('amount')?.invalid && form.get('amount')?.touched) {
            <span class="error">Monto debe ser mayor a 0</span>
          }
        </div>

        <div class="form-group">
          <label for="loanDate">Fecha del Préstamo *</label>
          <input 
            id="loanDate" 
            type="date" 
            formControlName="loanDate" 
            required>
          @if (form.get('loanDate')?.invalid && form.get('loanDate')?.touched) {
            <span class="error">Fecha es requerida</span>
          }
        </div>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label for="dueDate">Fecha de Vencimiento</label>
          <input 
            id="dueDate" 
            type="date" 
            formControlName="dueDate">
        </div>
      </div>

      <div class="form-group">
        <label for="interestType">Tipo de Interés</label>
        <select id="interestType" formControlName="interestType" (change)="onInterestTypeChange()">
          <option value="NONE">Sin Interés</option>
          <option value="FIXED">Interés Fijo</option>
          <option value="PERCENTAGE">Porcentaje</option>
        </select>
      </div>

      @if (showInterestField()) {
        <div class="form-group">
          <label for="interestRate">
            Valor de Interés {{ interestType() === 'PERCENTAGE' ? '(%)' : '' }} *
          </label>
          <input 
            id="interestRate" 
            type="number" 
            formControlName="interestRate" 
            placeholder="0.00"
            step="0.01"
            required>
          @if (form.get('interestRate')?.invalid && form.get('interestRate')?.touched) {
            <span class="error">Interés inválido</span>
          }
        </div>

        @if (expectedTotal()) {
          <div class="calculated-total">
            <strong>Total Esperado:</strong> {{ formatCurrency(expectedTotal()) }}
          </div>
        }
      }

      <div class="form-group">
        <label for="description">Descripción</label>
        <textarea 
          id="description" 
          formControlName="description"
          placeholder="Notas adicionales..."
          rows="3">
        </textarea>
      </div>

      <div class="form-actions">
        <button type="button" class="btn-secondary" (click)="onCancel()" [disabled]="isLoading">
          Cancelar
        </button>
        <button type="submit" class="btn-primary" [disabled]="!form.valid || isLoading">
          {{ isLoading ? 'Guardando...' : (editingLoan ? 'Actualizar' : 'Crear Préstamo') }}
        </button>
      </div>
    </form>
  `,
  styles: [`
    form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    label {
      font-weight: 600;
      margin-bottom: 0.5rem;
      color: #1f2937;
      font-size: 0.95rem;
    }

    input[type="text"],
    input[type="number"],
    input[type="date"],
    select,
    textarea {
      padding: 0.625rem;
      border: 1px solid #d1d5db;
      border-radius: 0.375rem;
      font-size: 0.95rem;
      font-family: inherit;
    }

    input[type="text"]:focus,
    input[type="number"]:focus,
    input[type="date"]:focus,
    select:focus,
    textarea:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .error {
      color: #dc2626;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .calculated-total {
      background-color: #f0fdf4;
      padding: 1rem;
      border-radius: 0.375rem;
      color: #166534;
      font-size: 1rem;
    }

    .form-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 1rem;
    }

    .btn-primary, .btn-secondary {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 0.375rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #2563eb;
    }

    .btn-primary:disabled {
      background-color: #9ca3af;
      cursor: not-allowed;
    }

    .btn-secondary {
      background-color: #f3f4f6;
      color: #374151;
    }

    .btn-secondary:hover:not(:disabled) {
      background-color: #e5e7eb;
    }

    .btn-secondary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `]
})
export class LoanFormOrganismComponent implements OnInit {
  @Input() contacts: Contact[] = [];
  @Input() editingLoan: Loan | null = null;
  @Input() isLoading = false;

  @Output() submit = new EventEmitter<CreateLoanRequest>();
  @Output() cancel = new EventEmitter<void>();

  form!: FormGroup;

  interestType = signal<string>('NONE');
  showInterestField = computed(() => this.interestType() !== 'NONE');
  expectedTotal = computed(() => this.calculateExpectedTotal());

  constructor(private fb: FormBuilder) {
    this.createForm();
  }

  ngOnInit(): void {
    if (this.editingLoan) {
      this.populateForm();
    }
  }

  private createForm(): void {
    this.form = this.fb.group({
      contactId: ['', Validators.required],
      title: ['', Validators.required],
      amount: ['', [Validators.required, Validators.min(0.01)]],
      loanDate: [new Date().toISOString().split('T')[0], Validators.required],
      dueDate: [''],
      interestType: ['NONE'],
      interestRate: [0],
      description: ['']
    });
  }

  private populateForm(): void {
    if (!this.editingLoan) return;

    this.form.patchValue({
      contactId: this.editingLoan.contactId,
      title: this.editingLoan.title,
      amount: this.editingLoan.principalAmount,
      loanDate: this.editingLoan.loanDate,
      dueDate: this.editingLoan.dueDate,
      interestType: this.editingLoan.interestType,
      interestRate: this.editingLoan.interestRate || 0,
      description: this.editingLoan.description
    });

    this.interestType.set(this.editingLoan.interestType);
  }

  onInterestTypeChange(): void {
    const interestType = this.form.get('interestType')?.value;
    this.interestType.set(interestType);

    if (interestType === 'NONE') {
      this.form.get('interestRate')?.setValue(0);
    }
  }

  calculateExpectedTotal(): number {
    const amount = parseFloat(this.form.get('amount')?.value || 0);
    const interestType = this.form.get('interestType')?.value;
    const interestRate = parseFloat(this.form.get('interestRate')?.value || 0);

    if (interestType === 'NONE' || !interestRate) {
      return amount;
    }

    if (interestType === 'FIXED') {
      return amount + interestRate;
    }

    if (interestType === 'PERCENTAGE') {
      return amount + (amount * interestRate) / 100;
    }

    return amount;
  }

  onSubmit(): void {
    if (!this.form.valid) {
      return;
    }

    const formData: CreateLoanRequest = {
      contactId: this.form.get('contactId')?.value,
      direction: 'GIVEN',
      title: this.form.get('title')?.value,
      amount: parseFloat(this.form.get('amount')?.value),
      interestType: this.form.get('interestType')?.value,
      interestRate: parseFloat(this.form.get('interestRate')?.value || 0),
      expectedTotal: this.calculateExpectedTotal(),
      loanDate: this.form.get('loanDate')?.value,
      dueDate: this.form.get('dueDate')?.value || undefined,
      description: this.form.get('description')?.value
    };

    this.submit.emit(formData);
  }

  onCancel(): void {
    this.cancel.emit();
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP'
    }).format(value);
  }
}
