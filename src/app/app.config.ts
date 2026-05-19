import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { AuthServicePort } from './domain/service/auth-service.port';
import { HttpAuthAdapter } from './infrastructure/adapter/http-auth.adapter';
import { TokenStoragePort } from './domain/service/token-storage.port';
import { LocalStorageTokenAdapter } from './infrastructure/adapter/local-storage-token.adapter';
import { authInterceptor } from './infrastructure/adapter/auth.interceptor';
import { errorInterceptor } from './infrastructure/adapter/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    { provide: AuthServicePort, useClass: HttpAuthAdapter },
    { provide: TokenStoragePort, useClass: LocalStorageTokenAdapter },
  ],
};
