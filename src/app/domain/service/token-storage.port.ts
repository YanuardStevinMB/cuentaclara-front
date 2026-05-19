export abstract class TokenStoragePort {
  abstract saveToken(token: string): void;
  abstract saveRefreshToken(token: string): void;
  abstract getToken(): string | null;
  abstract getRefreshToken(): string | null;
  abstract clearTokens(): void;
}
