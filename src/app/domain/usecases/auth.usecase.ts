import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthToken } from '../model/auth-token.model';
import { LoginRequest } from '../model/login-request.model';
import { RegisterRequest } from '../model/register-request.model';
import { AuthServicePort } from '../service/auth-service.port';
import { TokenStoragePort } from '../service/token-storage.port';

@Injectable({ providedIn: 'root' })
export class AuthUseCase {
  private readonly authPort = inject(AuthServicePort);
  private readonly tokenStorage = inject(TokenStoragePort);

  register(request: RegisterRequest): Observable<{ message: string }> {
    return this.authPort.register(request);
  }

  login(request: LoginRequest): Observable<AuthToken> {
    return this.authPort.login(request).pipe(
      tap((token) => {
        this.tokenStorage.saveToken(token.accessToken);
        this.tokenStorage.saveRefreshToken(token.refreshToken);
      })
    );
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.authPort.forgotPassword(email);
  }

  resetPassword(token: string, newPassword: string): Observable<{ message: string }> {
    return this.authPort.resetPassword(token, newPassword);
  }

  logout(): Observable<{ message: string }> {
    return this.authPort.logout().pipe(
      tap(() => {
        this.tokenStorage.clearTokens();
      })
    );
  }

  isAuthenticated(): boolean {
    return this.tokenStorage.getToken() !== null;
  }

  getToken(): string | null {
    return this.tokenStorage.getToken();
  }
}
