import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProfileServicePort } from '../../domain/service/profile-service.port';
import {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  UpdatePreferencesRequest,
  PrivacyConsentRequest,
  DeactivateAccountRequest,
  UserPreference,
} from '../../domain/model/profile.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HttpProfileAdapter extends ProfileServicePort {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/users/me`;

  getProfile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(this.baseUrl);
  }

  updateProfile(request: UpdateProfileRequest): Observable<ProfileResponse> {
    return this.http.put<ProfileResponse>(this.baseUrl, request);
  }

  changePassword(request: ChangePasswordRequest): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/password`, request);
  }

  updatePreferences(request: UpdatePreferencesRequest): Observable<UserPreference> {
    return this.http.patch<UserPreference>(`${this.baseUrl}/preferences`, request);
  }

  savePrivacyConsent(request: PrivacyConsentRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/privacy-consent`, request);
  }

  deactivateAccount(request: DeactivateAccountRequest): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(this.baseUrl, { body: request });
  }
}
