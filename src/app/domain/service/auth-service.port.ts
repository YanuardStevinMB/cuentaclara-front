import { Observable } from 'rxjs';
import { AuthToken } from '../model/auth-token.model';
import { LoginRequest } from '../model/login-request.model';
import { RegisterRequest } from '../model/register-request.model';

export abstract class AuthServicePort {
  abstract register(request: RegisterRequest): Observable<{ message: string }>;
  abstract login(request: LoginRequest): Observable<AuthToken>;
  abstract forgotPassword(email: string): Observable<{ message: string }>;
  abstract resetPassword(token: string, newPassword: string): Observable<{ message: string }>;
  abstract logout(): Observable<{ message: string }>;
}
