import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileServicePort } from '../../../../domain/service/profile-service.port';
import { ProfileResponse } from '../../../../domain/model/profile.model';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="max-w-3xl mx-auto p-8">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">Configuración de cuenta</h1>
      <p class="text-gray-500 mb-8">Administra tu perfil, seguridad y preferencias</p>

      @if (loading()) {
        <div class="text-center py-12 text-gray-400">Cargando...</div>
      } @else {
        <!-- Profile Section -->
        <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Perfil de Usuario</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nombre completo</label>
              <input
                type="text"
                [(ngModel)]="fullName"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
              <input
                type="email"
                [value]="profile()?.email"
                disabled
                class="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
              <input
                type="text"
                [(ngModel)]="phone"
                placeholder="+57 300 000 0000"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <button
              (click)="saveProfile()"
              [disabled]="savingProfile()"
              class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium text-sm"
            >
              {{ savingProfile() ? 'Guardando...' : 'Guardar cambios' }}
            </button>
            @if (profileMsg()) {
              <p class="text-sm text-emerald-600">{{ profileMsg() }}</p>
            }
          </div>
        </section>

        <!-- Security Section -->
        <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Seguridad</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Contraseña actual</label>
              <input
                type="password"
                [(ngModel)]="currentPassword"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Nueva contraseña</label>
              <input
                type="password"
                [(ngModel)]="newPassword"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Confirmar contraseña</label>
              <input
                type="password"
                [(ngModel)]="confirmPassword"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              />
            </div>
            <button
              (click)="changePassword()"
              [disabled]="savingPassword()"
              class="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium text-sm"
            >
              {{ savingPassword() ? 'Cambiando...' : 'Cambiar contraseña' }}
            </button>
            @if (passwordMsg()) {
              <p class="text-sm" [class.text-emerald-600]="!passwordError()" [class.text-red-600]="passwordError()">{{ passwordMsg() }}</p>
            }
          </div>
        </section>

        <!-- Preferences Section -->
        <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Preferencias</h2>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Moneda</label>
              <select
                [(ngModel)]="currency"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="COP">COP - Peso colombiano</option>
                <option value="USD">USD - Dólar estadounidense</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Formato de fecha</label>
              <select
                [(ngModel)]="dateFormat"
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
          </div>
          <button
            (click)="savePreferences()"
            [disabled]="savingPrefs()"
            class="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium text-sm"
          >
            {{ savingPrefs() ? 'Guardando...' : 'Guardar preferencias' }}
          </button>
          @if (prefsMsg()) {
            <p class="mt-2 text-sm text-emerald-600">{{ prefsMsg() }}</p>
          }
        </section>

        <!-- Privacy Section -->
        <section class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 mb-4">Privacidad y Datos</h2>
          <p class="text-sm text-gray-600 mb-4">
            Al aceptar, consientes el tratamiento de tus datos personales según nuestra política de privacidad vigente.
          </p>
          <label class="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              [(ngModel)]="privacyAccepted"
              class="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
            />
            <span class="text-sm text-gray-700">Acepto la política de privacidad v1.0</span>
          </label>
          <button
            (click)="saveConsent()"
            [disabled]="savingConsent()"
            class="mt-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium text-sm"
          >
            {{ savingConsent() ? 'Guardando...' : 'Guardar consentimiento' }}
          </button>
          @if (consentMsg()) {
            <p class="mt-2 text-sm text-emerald-600">{{ consentMsg() }}</p>
          }
        </section>

        <!-- Danger Zone -->
        <section class="bg-white rounded-xl shadow-sm border border-red-200 p-6">
          <h2 class="text-lg font-semibold text-red-700 mb-2">Zona de Peligro</h2>
          <p class="text-sm text-gray-600 mb-4">
            Esta acción desactivará tu cuenta de forma permanente. Escribe <strong>ELIMINAR</strong> para confirmar.
          </p>
          <input
            type="text"
            [(ngModel)]="deleteConfirmation"
            placeholder="Escribe ELIMINAR"
            class="w-full px-3 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none mb-4"
          />
          <button
            (click)="deactivateAccount()"
            [disabled]="deactivating() || deleteConfirmation !== 'ELIMINAR'"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 font-medium text-sm"
          >
            {{ deactivating() ? 'Procesando...' : 'Desactivar cuenta' }}
          </button>
          @if (deleteMsg()) {
            <p class="mt-2 text-sm text-red-600">{{ deleteMsg() }}</p>
          }
        </section>
      }
    </div>
  `,
})
export class SettingsPageComponent implements OnInit {
  private readonly profileService = inject(ProfileServicePort);
  private readonly router = inject(Router);

  profile = signal<ProfileResponse | null>(null);
  loading = signal(true);

  // Profile fields
  fullName = '';
  phone = '';
  savingProfile = signal(false);
  profileMsg = signal('');

  // Security fields
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  savingPassword = signal(false);
  passwordMsg = signal('');
  passwordError = signal(false);

  // Preferences fields
  currency = 'COP';
  dateFormat = 'DD/MM/YYYY';
  savingPrefs = signal(false);
  prefsMsg = signal('');

  // Privacy fields
  privacyAccepted = false;
  savingConsent = signal(false);
  consentMsg = signal('');

  // Danger zone
  deleteConfirmation = '';
  deactivating = signal(false);
  deleteMsg = signal('');

  ngOnInit(): void {
    this.profileService.getProfile().subscribe({
      next: (p) => {
        this.profile.set(p);
        this.fullName = p.fullName;
        this.phone = p.phone || '';
        this.currency = p.preferences.currency;
        this.dateFormat = p.preferences.dateFormat;
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  saveProfile(): void {
    this.savingProfile.set(true);
    this.profileMsg.set('');
    this.profileService.updateProfile({ fullName: this.fullName, phone: this.phone || null }).subscribe({
      next: (p) => {
        this.profile.set(p);
        this.profileMsg.set('Perfil actualizado correctamente');
        this.savingProfile.set(false);
      },
      error: () => this.savingProfile.set(false),
    });
  }

  changePassword(): void {
    this.passwordError.set(false);
    if (this.newPassword !== this.confirmPassword) {
      this.passwordMsg.set('Las contraseñas no coinciden');
      this.passwordError.set(true);
      return;
    }
    this.savingPassword.set(true);
    this.passwordMsg.set('');
    this.profileService.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword,
    }).subscribe({
      next: () => {
        this.passwordMsg.set('Contraseña cambiada correctamente');
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.savingPassword.set(false);
      },
      error: () => {
        this.passwordMsg.set('Error al cambiar la contraseña');
        this.passwordError.set(true);
        this.savingPassword.set(false);
      },
    });
  }

  savePreferences(): void {
    this.savingPrefs.set(true);
    this.prefsMsg.set('');
    this.profileService.updatePreferences({ currency: this.currency, dateFormat: this.dateFormat }).subscribe({
      next: () => {
        this.prefsMsg.set('Preferencias guardadas');
        this.savingPrefs.set(false);
      },
      error: () => this.savingPrefs.set(false),
    });
  }

  saveConsent(): void {
    this.savingConsent.set(true);
    this.consentMsg.set('');
    this.profileService.savePrivacyConsent({ policyVersion: 'v1.0', accepted: this.privacyAccepted }).subscribe({
      next: () => {
        this.consentMsg.set('Consentimiento registrado');
        this.savingConsent.set(false);
      },
      error: () => this.savingConsent.set(false),
    });
  }

  deactivateAccount(): void {
    this.deactivating.set(true);
    this.deleteMsg.set('');
    this.profileService.deactivateAccount({ confirmationText: this.deleteConfirmation }).subscribe({
      next: () => {
        this.deactivating.set(false);
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        this.deleteMsg.set('Error al desactivar la cuenta');
        this.deactivating.set(false);
      },
    });
  }
}
