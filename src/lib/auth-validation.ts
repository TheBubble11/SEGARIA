import type { StaffUser } from "@/types";

export type LoginFeedbackCode =
  | "LOGIN_SUCCESS"
  | "EMPTY_CREDENTIALS"
  | "EMPTY_IDENTIFIER"
  | "EMPTY_PASSWORD"
  | "EMAIL_NOT_FOUND"
  | "WRONG_PASSWORD"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_INACTIVE"
  | "PROFILE_NOT_FOUND"
  | "RATE_LIMITED"
  | "SERVER_ERROR";

export interface LoginApiResponse {
  code: LoginFeedbackCode;
  message?: string;
  error?: string;
  user?: StaffUser;
}

export type LoginInputValidationResult =
  | {
      ok: true;
      identifier: string;
      email: string;
      usernameCandidate: string;
    }
  | {
      ok: false;
      code:
        | "EMPTY_CREDENTIALS"
        | "EMPTY_IDENTIFIER"
        | "EMPTY_PASSWORD"
        | "EMAIL_NOT_FOUND";
      error: string;
    };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(
  rawIdentifier: string | undefined,
  rawPassword: string | undefined
): LoginInputValidationResult {
  const identifier = (rawIdentifier ?? "").trim();
  const password = rawPassword ?? "";
  const hasPassword = password.trim().length > 0;

  if (!identifier && !hasPassword) {
    return {
      ok: false,
      code: "EMPTY_CREDENTIALS",
      error: "Email/Username dan Kata Sandi harus diisi",
    };
  }

  if (!identifier) {
    return {
      ok: false,
      code: "EMPTY_IDENTIFIER",
      error: "Email/Username harus diisi",
    };
  }

  if (!hasPassword) {
    return {
      ok: false,
      code: "EMPTY_PASSWORD",
      error: "Kata Sandi harus diisi",
    };
  }

  if (identifier.includes("@")) {
    if (!EMAIL_REGEX.test(identifier)) {
      return {
        ok: false,
        code: "EMAIL_NOT_FOUND",
        error: "Email/Username salah",
      };
    }

    const normalizedEmail = identifier.toLowerCase();
    return {
      ok: true,
      identifier,
      email: normalizedEmail,
      usernameCandidate: normalizedEmail.split("@")[0] ?? normalizedEmail,
    };
  }

  if (/\s/.test(identifier)) {
    return {
      ok: false,
      code: "EMAIL_NOT_FOUND",
      error: "Email/Username salah",
    };
  }

  const normalizedUsername = identifier.toLowerCase();
  return {
    ok: true,
    identifier,
    email: `${normalizedUsername}@segaria.com`,
    usernameCandidate: normalizedUsername,
  };
}
