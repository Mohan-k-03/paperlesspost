import assert from "node:assert/strict";
import test from "node:test";
import {
  createAuthToken,
  createOAuthState,
  generateNumericOtp,
  hashOtp,
  hashPassword,
  normalizeEmail,
  normalizePhone,
  verifyAuthToken,
  verifyOAuthState,
  verifyOtpHash,
  verifyPassword,
} from "./auth.js";

test("hashes and verifies passwords using scrypt", () => {
  const hash = hashPassword("AtelierPass!23");
  assert.equal(verifyPassword("AtelierPass!23", hash), true);
  assert.equal(verifyPassword("wrong-pass", hash), false);
  assert.equal(verifyPassword("AtelierPass!23", "malformed"), false);
});

test("creates and verifies signed auth tokens and rejects tampering", () => {
  const token = createAuthToken({
    email: "clara@noelandco.com",
    name: "Clara Vance",
    role: "creator",
  });

  const payload = verifyAuthToken(token);
  assert.equal(payload?.email, "clara@noelandco.com");
  assert.equal(payload?.role, "creator");

  const tampered = `${token.slice(0, -3)}xxx`;
  assert.equal(verifyAuthToken(tampered), null);
});

test("creates and verifies Google OAuth state tokens and rejects tampering", () => {
  const state = createOAuthState({
    wantsCreator: true,
    returnOrigin: "http://localhost:5173",
  });
  const verified = verifyOAuthState(state);
  assert.equal(verified?.wantsCreator, true);
  assert.equal(verified?.returnOrigin, "http://localhost:5173");
  assert.equal(verifyOAuthState(`${state}tamper`), null);
});

test("normalizes email/phone and hashes/verifies 6-digit OTPs", () => {
  assert.equal(normalizeEmail("  User@Example.COM "), "user@example.com");
  assert.equal(normalizeEmail("bad-email"), "");
  assert.equal(normalizePhone("+91 98765 43210"), "+919876543210");
  assert.equal(normalizePhone("9876543210"), "+919876543210");
  assert.equal(normalizePhone("123"), "");

  const otp = generateNumericOtp();
  assert.match(otp, /^\d{6}$/);
  const hash = hashOtp("sms", "+919876543210", otp);
  assert.equal(verifyOtpHash("sms", "+919876543210", otp, hash), true);
  assert.equal(verifyOtpHash("sms", "+919876543210", "000000", hash), false);
  assert.equal(verifyOtpHash("email", "+919876543210", otp, hash), false);
});
