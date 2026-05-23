import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovementServicePort } from '../../../../domain/service/movement-service.port';
import {
  Movement,
  MovementPage,
  MovementSummary,
  MovementFilter,
  MovementRequest,
  Category,
} from '../../../../domain/model/movement.model';

@Component({
  selector: 'app-movements-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movements-page.component.html',
})
export class MovementsPageComponent implements OnInit {
  private readonly movementService = inject(MovementServicePort);

  movements = signal<Movement[]>([]);
  summary = signal<MovementSummary>({ totalIncome: 0, totalExpenses: 0, balance: 0 });
  categories = signal<Category[]>([]);
  totalPages = signal(0);
  totalElements = signal(0);

  // Filters
  currentPage = signal(0);
  pageSize = signal(10);
  filterType = signal<'INCOME' | 'EXPENSE' | null>(null);
  filterScope = signal<'PERSONAL' | 'BUSINESS' | null>(null);
  filterCategory = signal<string | null>(null);
  filterDateRange = signal<string>('30');
  searchQuery = signal('');

  // UI state
  showAddModal = signal(false);
  editingMovement = signal<Movement | null>(null);
  isLoading = signal(false);

  // Form
  form = signal<MovementRequest>({
    categoryId: '',
    type: 'EXPENSE',
    amount: 0,
    description: '',
    movementDate: new Date().toISOString().slice(0, 10),
    scope: 'PERSONAL',
    paymentMethod: '',
  });

  filteredMovements = computed(() => {
    const query = this.searchQuery().toLowerCase();
    if (!query) return this.movements();
    return this.movements().filter(
      (m) =>
        m.description.toLowerCase().includes(query) ||
        m.categoryName?.toLowerCase().includes(query)
    );
  });

  filteredCategories = computed(() => {
    const type = this.form().type;
    return this.categories().filter((c) => c.type === type && c.active);
  });

  pages = computed(() => {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    const start = Math.max(0, current - 1);
    const end = Math.min(total, start + 3);
    for (let i = start; i < end; i++) {
      pages.push(i);
    }
    return pages;
  });

  ngOnInit() {
    this.loadCategories();
    this.loadMovements();
    this.loadSummary();
  }

  loadMovements() {
    this.isLoading.set(true);
    const filter = this.buildFilter();
    this.movementService.getMovements(filter).subscribe({
      next: (page) => {
        if (page) {
          this.movements.set(page.content ?? []);
          this.totalPages.set(page.totalPages ?? 0);
          this.totalElements.set(page.totalElements ?? 0);
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  loadSummary() {
    const filter = this.buildFilter();
    this.movementService.getSummary(filter).subscribe({
      next: (s) => { if (s) this.summary.set(s); },
    });
  }

  loadCategories() {
    this.movementService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => console.error('Error loading categories:', err),
    });
  }

  private buildFilter(): MovementFilter {
    const now = new Date();
    const days = parseInt(this.filterDateRange());
    const dateFrom = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const dateTo = now.toISOString().slice(0, 10);

    return {
      page: this.currentPage(),
      size: this.pageSize(),
      type: this.filterType() ?? undefined,
      scope: this.filterScope() ?? undefined,
      categoryId: this.filterCategory() ?? undefined,
      dateFrom,
      dateTo,
    };
  }

  onFilterTypeChange(type: 'INCOME' | 'EXPENSE' | null) {
    this.filterType.set(type);
    this.currentPage.set(0);
    this.loadMovements();
    this.loadSummary();
  }

  onFilterScopeChange(scope: 'PERSONAL' | 'BUSINESS' | null) {
    this.filterScope.set(scope);
    this.currentPage.set(0);
    this.loadMovements();
    this.loadSummary();
  }

  onFilterCategoryChange(categoryId: string) {
    this.filterCategory.set(categoryId || null);
    this.currentPage.set(0);
    this.loadMovements();
    this.loadSummary();
  }

  onDateRangeChange(range: string) {
    this.filterDateRange.set(range);
    this.currentPage.set(0);
    this.loadMovements();
    this.loadSummary();
  }

  goToPage(page: number) {
    this.currentPage.set(page);
    this.loadMovements();
  }

  openAddModal() {
    this.editingMovement.set(null);
    this.form.set({
      categoryId: '',
      type: 'EXPENSE',
      amount: 0,
      description: '',
      movementDate: new Date().toISOString().slice(0, 10),
      scope: 'PERSONAL',
      paymentMethod: '',
    });
    this.showAddModal.set(true);
  }

  openEditModal(m: Movement) {
    this.editingMovement.set(m);
    this.form.set({
      categoryId: m.categoryId,
      type: m.type,
      amount: m.amount,
      description: m.description,
      movementDate: m.movementDate,
      scope: m.scope,
      paymentMethod: m.paymentMethod || '',
    });
    this.showAddModal.set(true);
  }

  closeModal() {
    this.showAddModal.set(false);
    this.editingMovement.set(null);
  }

  saveMovement() {
    const data = this.form();
    const editing = this.editingMovement();
    if (editing) {
      this.movementService.updateMovement(editing.id, data).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovements();
          this.loadSummary();
        },
      });
    } else {
      this.movementService.createMovement(data).subscribe({
        next: () => {
          this.closeModal();
          this.loadMovements();
          this.loadSummary();
        },
      });
    }
  }

  deleteMovement(id: string) {
    this.movementService.deleteMovement(id).subscribe({
      next: () => {
        this.loadMovements();
        this.loadSummary();
      },
    });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(value);
  }

  getTypeLabel(type: string): string {
    return type === 'INCOME' ? 'Ingreso' : 'Gasto';
  }

  getScopeLabel(scope: string): string {
    return scope === 'PERSONAL' ? 'Personal' : 'Negocio';
  }

  updateFormField(field: string, value: any) {
    this.form.update((f) => ({ ...f, [field]: value }));
  }

  Math = Math;
}
