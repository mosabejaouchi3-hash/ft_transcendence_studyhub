export type JwtPayload = {
  id: string;
};

export const ErrorCode = {
  BAD_REQUEST: "bad_request",
  UNAUTHORIZED: "unauthorized",
  FORBIDDEN: "forbidden",
  NOT_FOUND: "not_found",
  CONFLICT: "conflict",
  INTERNAL_ERROR: "internal_error",  
  EMAIL_EXISTS: "email_exists",
  USERNAME_EXISTS: "username_exists",
  INVALID_CREDENTIALS: "invalid_credentials",
  ACCOUNT_BLOCKED: "account_blocked",
  LOGIN_BLOCKED: "login_blocked",
  INVALID_TOKEN: "invalid_token",
  OAUTH_LOGIN: "oauth_login",
  PLAYLOAD_TOO_LARGE: "payload_too_large",
  UNSUPPORTED_MEDIA_TYPE: "unsupported_media_type",
  GOOGLE_LOGIN_FAILED: "google_login_failed",
  GOOGLE_EMAIL_EXISTS: "google_email_exists"
} as const;
