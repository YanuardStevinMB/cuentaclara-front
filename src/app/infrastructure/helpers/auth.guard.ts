import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthUseCase } from '../../domain/usecases/auth.usecase';

export const authGuard: CanActivateFn = () => {
  const authUseCase = inject(AuthUseCase);
  const router = inject(Router);

  if (authUseCase.isAuthenticated()) {
    return true;
  }

  router.navigate(['/auth/login']);
  return false;
};
