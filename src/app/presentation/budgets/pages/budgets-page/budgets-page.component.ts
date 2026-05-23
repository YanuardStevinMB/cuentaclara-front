import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetServicePort } from '../../../../domain/service/budget-service.port';
import { Budget, BudgetSummary } from '../../../../domain/model/budget.model';
import { MovementServicePort } from '../../../../domain/service/movement-service.port';
import { Category } from '../../../../domain/model/movement.model';

@Component({
  selector: 'app-budgets-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './budgets-page.component.html'
})
export class BudgetsPageComponent implements OnInit {
  Math = Math;

  budgets = signal<Budget[]>([]);
  summary = signal<BudgetSummary | null>(null);
  categories = signal<Category[]>([]);
  selectedMonth = signal(new Date().getMonth() + 1);
  selectedYear = signal(new Date().getFullYear());

  showModal = signal(false);
  editingBudget = signal<Budget | null>(null);
  formCategoryId = signal('');
  formLimit = signal<number>(0);
  formThreshold = signal<number>(80);
  saving = signal(false);

  months = [
    { value: 1, label: 'Enero' }, { value: 2, label: 'Febrero' },
    { value: 3, label: 'Marzo' }, { value: 4, label: 'Abril' },
    { value: 5, label: 'Mayo' }, { value: 6, label: 'Junio' },
    { value: 7, label: 'Julio' }, { value: 8, label: 'Agosto' },
    { value: 9, label: 'Septiembre' }, { value: 10, label: 'Octubre' },
    { value: 11, label: 'Noviembre' }, { value: 12, label: 'Diciembre' }
  ];
  years: number[] = [];

  constructor(
    private budgetService: BudgetServicePort,
    private movementService: MovementServicePort
  ) {
    const currentYear = new Date().getFullYear();
    this.years = [currentYear - 1, currentYear, currentYear + 1];
  }

  ngOnInit() {
    this.loadBudgets();
    this.loadCategories();
  }

  loadBudgets() {
    const m = this.selectedMonth();
    const y = this.selectedYear();
    this.budgetService.getBudgets(m, y).subscribe(b => this.budgets.set(b ?? []));
    this.budgetService.getSummary(m, y).subscribe(s => this.summary.set(s));
  }

  loadCategories() {
    this.movementService.getCategories().subscribe(cats => {
      this.categories.set(cats.filter(c => c.type === 'EXPENSE'));
    });
  }

  openCreateModal() {
    this.editingBudget.set(null);
    this.formCategoryId.set('');
    this.formLimit.set(0);
    this.formThreshold.set(80);
    this.showModal.set(true);
  }

  openEditModal(b: Budget) {
    this.editingBudget.set(b);
    this.formLimit.set(b.limitAmount);
    this.formThreshold.set(b.alertThresholdPercent);
    this.showModal.set(true);
  }

  closeModal() {
    this.showModal.set(false);
  }

  saveBudget() {
    this.saving.set(true);
    const editing = this.editingBudget();

    if (editing) {
      this.budgetService.updateBudget(editing.id, {
        limitAmount: this.formLimit(),
        alertThreshold: this.formThreshold()
      }).subscribe({
        next: () => { this.closeModal(); this.loadBudgets(); this.saving.set(false); },
        error: () => this.saving.set(false)
      });
    } else {
      this.budgetService.createBudget({
        categoryId: this.formCategoryId(),
        month: this.selectedMonth(),
        year: this.selectedYear(),
        limitAmount: this.formLimit(),
        alertThreshold: this.formThreshold()
      }).subscribe({
        next: () => { this.closeModal(); this.loadBudgets(); this.saving.set(false); },
        error: () => this.saving.set(false)
      });
    }
  }

  toggleBudgetStatus(b: Budget) {
    this.budgetService.toggleStatus(b.id, !b.active).subscribe(() => this.loadBudgets());
  }

  getProgressColor(b: Budget): string {
    if (b.percentUsed >= 100) return 'bg-red-500';
    if (b.percentUsed >= b.alertThresholdPercent) return 'bg-amber-500';
    return 'bg-green-500';
  }
}
