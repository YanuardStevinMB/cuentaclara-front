export interface UserPreference {
  currency: string;
  dateFormat: string;
}

export interface ProfileResponse {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  status: string;
  systemRole: string;
  preferences: UserPreference;
}

export interface UpdateProfileRequest {
  fullName: string;
  phone: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface UpdatePreferencesRequest {
  currency: string;
  dateFormat: string;
}

export interface PrivacyConsentRequest {
  policyVersion: string;
  accepted: boolean;
}

export interface DeactivateAccountRequest {
  confirmationText: string;
}
