import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { DashboardServicePort } from '../../../../domain/service/dashboard-service.port';
import { ProfileServicePort } from '../../../../domain/service/profile-service.port';
import { BudgetServicePort } from '../../../../domain/service/budget-service.port';
import { BudgetSummary } from '../../../../domain/model/budget.model';
import {
  DashboardSummary,
  MonthlyFlow,
  ExpenseByCategory,
  UpcomingPayment,
  DashboardAlert,
} from '../../../../domain/model/dashboard.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, BaseChartDirective],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Top bar -->
      <header class="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div class="flex items-center gap-4 flex-1">
          <div class="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Buscar transacciones..."
              class="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            />
            <svg class="absolute left-3 top-2.5 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <button class="relative p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            @if (alerts().length > 0) {
              <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            }
          </button>
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-bold">
              {{ userInitial() }}
            </div>
            <span class="text-sm font-medium text-gray-700">{{ userName() }}</span>
          </div>
        </div>
      </header>

      <!-- Content -->
      <div class="p-6">
        <!-- Greeting -->
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-gray-900">{{ greeting() }}, {{ firstName() }}</h1>
          <p class="text-gray-500 text-sm mt-1">Aquí tienes el resumen de tu situación financiera</p>
        </div>

        <!-- Grid layout -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Left column (2/3) -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Balance cards row -->
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="bg-emerald-600 text-white rounded-xl p-5 shadow-lg">
                <p class="text-emerald-100 text-xs font-medium uppercase tracking-wide">Balance Total</p>
                <p class="text-2xl font-bold mt-1">{{ summary().balance | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
              </div>
              <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">Ingresos</p>
                <p class="text-xl font-bold text-emerald-600 mt-1">{{ summary().totalIncome | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
              </div>
              <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <p class="text-gray-500 text-xs font-medium uppercase tracking-wide">Gastos</p>
                <p class="text-xl font-bold text-red-500 mt-1">{{ summary().totalExpenses | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
              </div>
            </div>

            <!-- Monthly flow chart -->
            <div class="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-lg font-semibold text-gray-900">Flujo de Caja Mensual</h2>
                <span class="text-xs text-gray-400">Últimos 6 meses</span>
              </div>
              @if (barChartData.datasets[0].data.length > 0) {
                <div style="position: relative; height: 220px; width: 100%;">
                  <canvas baseChart
                    [data]="barChartData"
                    [options]="barChartOptions"
                    [type]="'bar'">
                  </canvas>
                </div>
              } @else {
                <div class="flex flex-col items-center justify-center py-12 text-gray-400">
                  <svg class="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                  </svg>
                  <p class="text-sm">No hay datos de flujo de caja aún</p>
                </div>
              }
            </div>
          </div>

          <!-- Right column (1/3) -->
          <div class="space-y-6">
            <!-- Alerts -->
            <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 class="text-lg font-semibold text-gray-900 mb-3">Alertas Críticas</h2>
              @if (alerts().length > 0) {
                <div class="space-y-3">
                  @for (alert of alerts(); track alert.title) {
                    <div class="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                      <div class="flex-shrink-0 w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                        <svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                        </svg>
                      </div>
                      <div>
                        <p class="text-sm font-medium text-red-800">{{ alert.title }}</p>
                        <p class="text-xs text-red-600 mt-0.5">{{ alert.description }}</p>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="text-center py-6 text-gray-400">
                  <svg class="w-10 h-10 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <p class="text-sm">Sin alertas pendientes</p>
                </div>
              }
            </div>

            <!-- Expense distribution -->
            <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 class="text-lg font-semibold text-gray-900 mb-3">Distribución de Gastos</h2>
              @if (expenses().length > 0) {
                <div style="position: relative; height: 180px; width: 100%;">
                  <canvas baseChart
                    [data]="doughnutChartData"
                    [options]="doughnutChartOptions"
                    [type]="'doughnut'">
                  </canvas>
                </div>
                <div class="mt-4 space-y-2">
                  @for (cat of expenses(); track cat.category) {
                    <div class="flex items-center justify-between text-sm">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full" [style.background-color]="cat.color"></div>
                        <span class="text-gray-600">{{ cat.category }}</span>
                      </div>
                      <span class="font-medium text-gray-900">{{ cat.percentage }}%</span>
                    </div>
                  }
                </div>
              } @else {
                <div class="text-center py-6 text-gray-400">
                  <svg class="w-10 h-10 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"/>
                  </svg>
                  <p class="text-sm">Sin gastos registrados</p>
                </div>
              }
            </div>

            <!-- Budget summary -->
            @if (budgetSummary()) {
              <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                <h2 class="text-lg font-semibold text-gray-900 mb-3">Presupuestos</h2>
                <div class="space-y-2">
                  <div class="flex justify-between text-sm">
                    <span class="text-gray-500">Presupuestado</span>
                    <span class="font-medium">{{ budgetSummary()!.totalBudgeted | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
                  </div>
                  <div class="flex justify-between text-sm">
                    <span class="text-gray-500">Gastado</span>
                    <span class="font-medium text-red-600">{{ budgetSummary()!.totalSpent | currency:'COP':'symbol-narrow':'1.0-0' }}</span>
                  </div>
                  <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div class="h-2 rounded-full bg-emerald-500" [style.width.%]="budgetSummary()!.totalBudgeted > 0 ? (budgetSummary()!.totalSpent / budgetSummary()!.totalBudgeted * 100) : 0"></div>
                  </div>
                  @if (budgetSummary()!.exceededCount > 0 || budgetSummary()!.nearLimitCount > 0) {
                    <div class="mt-2 flex gap-2">
                      @if (budgetSummary()!.exceededCount > 0) {
                        <span class="text-xs px-2 py-1 bg-red-100 text-red-700 rounded-full">{{ budgetSummary()!.exceededCount }} excedido(s)</span>
                      }
                      @if (budgetSummary()!.nearLimitCount > 0) {
                        <span class="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded-full">{{ budgetSummary()!.nearLimitCount }} cerca del límite</span>
                      }
                    </div>
                  }
                </div>
              </div>
            }

            <!-- Upcoming payments -->
            <div class="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <h2 class="text-lg font-semibold text-gray-900 mb-3">Próximos Pagos</h2>
              @if (upcomingPayments().length > 0) {
                <div class="space-y-3">
                  @for (payment of upcomingPayments(); track payment.id) {
                    <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p class="text-sm font-medium text-gray-900">{{ payment.name }}</p>
                        <p class="text-xs text-gray-500 mt-0.5">{{ payment.dueDate | date:'d MMM yyyy' }}</p>
                      </div>
                      <div class="text-right">
                        <p class="text-sm font-bold text-gray-900">{{ payment.amount | currency:'COP':'symbol-narrow':'1.0-0' }}</p>
                        <span
                          class="inline-block mt-0.5 text-xs px-2 py-0.5 rounded-full font-medium"
                          [class]="getStatusClass(payment.status)"
                        >
                          {{ getStatusLabel(payment.status) }}
                        </span>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="text-center py-6 text-gray-400">
                  <svg class="w-10 h-10 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <p class="text-sm">Sin pagos programados</p>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- CuentaClara Plus banner -->
        <div class="mt-6 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-xl p-5 flex items-center justify-between text-white shadow-lg">
          <div>
            <h3 class="font-bold text-lg">CuentaClara Plus</h3>
            <p class="text-emerald-100 text-sm mt-1">Obtén reportes avanzados, presupuestos inteligentes y más.</p>
          </div>
          <button class="bg-white text-emerald-700 px-5 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-50 transition">
            Conocer más
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DashboardPageComponent implements OnInit {
  private readonly dashboardService = inject(DashboardServicePort);
  private readonly profileService = inject(ProfileServicePort);
  private readonly budgetService = inject(BudgetServicePort);

  userName = signal('');
  userInitial = signal('U');
  firstName = signal('');

  summary = signal<DashboardSummary>({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    activeLoansGiven: 0,
    activeLoansReceived: 0,
    overdueDebts: 0,
  });

  alerts = signal<DashboardAlert[]>([]);
  expenses = signal<ExpenseByCategory[]>([]);
  upcomingPayments = signal<UpcomingPayment[]>([]);
  budgetSummary = signal<BudgetSummary | null>(null);

  barChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      { data: [], label: 'Ingresos', backgroundColor: '#10b981', borderRadius: 4 },
      { data: [], label: 'Gastos', backgroundColor: '#ef4444', borderRadius: 4 },
    ],
  };

  barChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
      x: { grid: { display: false } },
    },
  };

  doughnutChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }],
  };

  doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    cutout: '70%',
  };

  greeting = signal('Buenos días');

  ngOnInit(): void {
    const hour = new Date().getHours();
    if (hour >= 12 && hour < 18) this.greeting.set('Buenas tardes');
    else if (hour >= 18) this.greeting.set('Buenas noches');

    this.profileService.getProfile().subscribe({
      next: (profile) => {
        if (!profile) return;
        this.userName.set(profile.fullName ?? '');
        this.userInitial.set(profile.fullName?.charAt(0).toUpperCase() || 'U');
        this.firstName.set(profile.fullName?.split(' ')[0] || 'Usuario');
      },
    });

    this.dashboardService.getSummary().subscribe({
      next: (data) => { if (data) this.summary.set(data); },
    });

    this.dashboardService.getMonthlyFlow(6).subscribe({
      next: (flows) => {
        if (!flows) return;
        this.barChartData = {
          labels: flows.map((f) => f.month),
          datasets: [
            { data: flows.map((f) => f.income), label: 'Ingresos', backgroundColor: '#10b981', borderRadius: 4 },
            { data: flows.map((f) => f.expenses), label: 'Gastos', backgroundColor: '#ef4444', borderRadius: 4 },
          ],
        };
      },
    });

    this.dashboardService.getAlerts().subscribe({
      next: (data) => { if (data) this.alerts.set(data); },
    });

    this.dashboardService.getExpensesByCategory().subscribe({
      next: (data) => {
        if (!data) return;
        this.expenses.set(data);
        this.doughnutChartData = {
          labels: data.map((d) => d.category),
          datasets: [
            {
              data: data.map((d) => d.amount),
              backgroundColor: data.map((d) => d.color || '#6b7280'),
            },
          ],
        };
      },
    });

    this.dashboardService.getUpcomingPayments().subscribe({
      next: (data) => { if (data) this.upcomingPayments.set(data); },
    });

    this.budgetService.getSummary().subscribe({
      next: (data) => { if (data) this.budgetSummary.set(data); },
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'OVERDUE':
        return 'bg-red-100 text-red-700';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-700';
      case 'PAID':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'OVERDUE':
        return 'Vencido';
      case 'PENDING':
        return 'Pendiente';
      case 'PAID':
        return 'Pagado';
      default:
        return status;
    }
  }
}
