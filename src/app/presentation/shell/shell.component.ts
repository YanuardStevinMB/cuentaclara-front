import { Component, inject, OnInit, signal } from '@angular/core';
import { SidebarLayoutComponent } from '../shared/layout/sidebar-layout.component';
import { MenuItem } from '../shared/layout/menu-item.model';
import { ProfileServicePort } from '../../domain/service/profile-service.port';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [SidebarLayoutComponent],
  template: `
    <app-sidebar-layout
      [menuItems]="menuItems"
      [userName]="userName()"
      [userEmail]="userEmail()"
      [userInitial]="userInitial()"
    />
  `,
})
export class ShellComponent implements OnInit {
  private readonly profileService = inject(ProfileServicePort);

  userName = signal('');
  userEmail = signal('');
  userInitial = signal('U');

  menuItems: MenuItem[] = [
    { label: 'Dashboard', icon: '&#x1F4CA;', route: '/dashboard' },
    { label: 'Movimientos', icon: '&#x1F4B8;', route: '/movements' },
    { label: 'Contactos', icon: '&#x1F464;', route: '/contacts' },
    { label: 'Préstamos', icon: '&#x1F4B3;', route: '/loans' },
    { label: 'Presupuestos', icon: '&#x1F4B0;', route: '/budgets' },
    { label: 'Reportes', icon: '&#x1F4C4;', route: '/reports' },
    { label: 'Ajustes', icon: '&#x2699;', route: '/settings' },
  ];

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (profile) => {
        if (!profile) return;
        this.userName.set(profile.fullName ?? '');
        this.userEmail.set(profile.email ?? '');
        this.userInitial.set(profile.fullName?.charAt(0).toUpperCase() || 'U');
      },
    });
  }
}
