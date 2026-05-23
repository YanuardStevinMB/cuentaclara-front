import { Component } from '@angular/core';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  template: `
    <div class="p-6">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Reportes</h1>
      <p class="text-gray-500 mb-8">Visualiza reportes de tus finanzas</p>
      <div class="bg-white rounded-xl border border-gray-100 p-12 text-center shadow-sm">
        <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
        </svg>
        <h2 class="text-lg font-semibold text-gray-700 mb-1">Próximamente</h2>
        <p class="text-sm text-gray-400">Esta funcionalidad estará disponible pronto.</p>
      </div>
    </div>
  `,
})
export class ReportsPageComponent {}
