import assert from "node:assert/strict";
import test from "node:test";
import {
  createAuthToken,
  hashPassword,
  verifyAuthToken,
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
