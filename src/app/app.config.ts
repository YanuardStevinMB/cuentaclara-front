import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';

import { routes } from './app.routes';
import { AuthServicePort } from './domain/service/auth-service.port';
import { HttpAuthAdapter } from './infrastructure/adapter/http-auth.adapter';
import { TokenStoragePort } from './domain/service/token-storage.port';
import { LocalStorageTokenAdapter } from './infrastructure/adapter/local-storage-token.adapter';
import { ProfileServicePort } from './domain/service/profile-service.port';
import { HttpProfileAdapter } from './infrastructure/adapter/http-profile.adapter';
import { DashboardServicePort } from './domain/service/dashboard-service.port';
import { HttpDashboardAdapter } from './infrastructure/adapter/http-dashboard.adapter';
import { MovementServicePort } from './domain/service/movement-service.port';
import { HttpMovementAdapter } from './infrastructure/adapter/http-movement.adapter';
import { ContactServicePort } from './domain/service/contact-service.port';
import { HttpContactAdapter } from './infrastructure/adapter/http-contact.adapter';
import { LoanServicePort } from './domain/service/loan-service.port';
import { HttpLoanAdapter } from './infrastructure/adapter/http-loan.adapter';
import { BudgetServicePort } from './domain/service/budget-service.port';
import { HttpBudgetAdapter } from './infrastructure/adapter/http-budget.adapter';
import { authInterceptor } from './infrastructure/adapter/auth.interceptor';
import { errorInterceptor } from './infrastructure/adapter/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    provideCharts(withDefaultRegisterables()),
    { provide: AuthServicePort, useClass: HttpAuthAdapter },
    { provide: TokenStoragePort, useClass: LocalStorageTokenAdapter },
    { provide: ProfileServicePort, useClass: HttpProfileAdapter },
    { provide: DashboardServicePort, useClass: HttpDashboardAdapter },
    { provide: MovementServicePort, useClass: HttpMovementAdapter },
    { provide: ContactServicePort, useClass: HttpContactAdapter },
    { provide: LoanServicePort, useClass: HttpLoanAdapter },
    { provide: BudgetServicePort, useClass: HttpBudgetAdapter },
  ],
};
