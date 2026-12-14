import { describe, expect, it } from "vitest";
import { isTemporaryAuthError } from "@/lib/auth-errors";

describe("temporary sign-in failure classification", () => {
  it.each([500, 502, 503, 504, 521, 530])("recognises service status %s", (status) => {
    expect(isTemporaryAuthError({ status, message: "Unexpected response" })).toBe(true);
  });
  it.each(["HTTP 530", "error code: 521", "Failed to fetch", "Load failed", "Request timed out"])("recognises transport failure %s", (message) => {
    expect(isTemporaryAuthError(new Error(message))).toBe(true);
  });
  it("recognises the authentication client's retryable network failure", () => {
    expect(isTemporaryAuthError({ name: "AuthRetryableFetchError", message: "Unexpected response" })).toBe(true);
  });
  it.each([
    { status: 400, message: "Invalid login credentials" },
    { status: 400, message: "Email not confirmed" },
    { status: 429, message: "Too many requests" },
  ])("does not mislabel an account or rate-limit error as an outage", (error) => {
    expect(isTemporaryAuthError(error)).toBe(false);
  });
  it("handles unknown errors safely", () => {
    expect(isTemporaryAuthError(null)).toBe(false);
  });
});