import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenStoragePort } from '../../domain/service/token-storage.port';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const tokenStorage = inject(TokenStoragePort);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        const errorCode = error.error?.code;
        if (errorCode === 'AUTH_004' || errorCode === 'AUTH_005') {
          tokenStorage.clearTokens();
          router.navigate(['/auth/login']);
        }
      }
      return throwError(() => error);
    })
  );
};
