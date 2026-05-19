import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MenuItem } from './menu-item.model';

@Component({
  selector: 'app-sidebar-layout',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="flex h-screen">
      <!-- Sidebar -->
      <aside class="w-64 bg-slate-900 text-white flex flex-col">
        <!-- Logo -->
        <div class="p-6 border-b border-slate-700">
          <h1 class="text-xl font-bold tracking-tight">
            <span class="text-emerald-400">Cuenta</span>Clara
          </h1>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          @for (item of menuItems(); track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="bg-slate-700/60 text-white"
              class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors text-sm font-medium"
            >
              <span class="text-lg" [innerHTML]="item.icon"></span>
              <span>{{ item.label }}</span>
            </a>
          }
        </nav>

        <!-- User info -->
        <div class="p-4 border-t border-slate-700">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-sm font-bold">
              {{ userInitial() }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-white truncate">{{ userName() }}</p>
              <p class="text-xs text-slate-400 truncate">{{ userEmail() }}</p>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main content -->
      <main class="flex-1 bg-gray-50 overflow-y-auto">
        <router-outlet />
      </main>
    </div>
  `,
})
export class SidebarLayoutComponent {
  menuItems = input<MenuItem[]>([]);
  userName = input<string>('');
  userEmail = input<string>('');
  userInitial = input<string>('U');
}
