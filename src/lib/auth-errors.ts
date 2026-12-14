/** Classify service failures without claiming a particular outage cause. */
export function isTemporaryAuthError(error: unknown): boolean {
  const details = typeof error === "object" && error !== null
    ? error as { status?: unknown; message?: unknown; name?: unknown }
    : {};
  const message = typeof details.message === "string" ? details.message : typeof error === "string" ? error : "";
  return (typeof details.status === "number" && details.status >= 500)
    || details.name === "AuthRetryableFetchError"
    || /\b(?:HTTP\s*5\d\d|error code:\s*5\d\d)\b|failed to fetch|fetch failed|network|load failed|timed?\s*out|service unavailable|bad gateway/i.test(message);
}

export function authErrorMessage(error: unknown): string {
  if (isTemporaryAuthError(error)) return "We cannot reach the sign-in service right now. Please wait a moment and try again. If this continues, check your internet connection.";
  const details = typeof error === "object" && error !== null ? error as { message?: unknown; status?: unknown } : {};
  const message = typeof details.message === "string" ? details.message : "";
  if (/invalid login credentials/i.test(message)) return "The email or password is incorrect. Please try again or use Forgot password.";
  if (/email not confirmed/i.test(message)) return "Please confirm your email using the link in your inbox before signing in.";
  if (details.status === 429 || /rate limit|too many requests/i.test(message)) return "Too many attempts. Please wait a few minutes before trying again.";
  // Keep actionable validation messages, but never expose raw gateway responses.
  if (/weak password|password should|password must|same password|already registered|invalid email/i.test(message)) return message;
  return "We could not complete your request. Please try again.";
}