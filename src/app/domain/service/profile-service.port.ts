import { Observable } from 'rxjs';
import {
  ProfileResponse,
  UpdateProfileRequest,
  ChangePasswordRequest,
  UpdatePreferencesRequest,
  PrivacyConsentRequest,
  DeactivateAccountRequest,
  UserPreference,
} from '../model/profile.model';

export abstract class ProfileServicePort {
  abstract getProfile(): Observable<ProfileResponse>;
  abstract updateProfile(request: UpdateProfileRequest): Observable<ProfileResponse>;
  abstract changePassword(request: ChangePasswordRequest): Observable<{ message: string }>;
  abstract updatePreferences(request: UpdatePreferencesRequest): Observable<UserPreference>;
  abstract savePrivacyConsent(request: PrivacyConsentRequest): Observable<{ message: string }>;
  abstract deactivateAccount(request: DeactivateAccountRequest): Observable<{ message: string }>;
}
