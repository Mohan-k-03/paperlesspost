import {
  createHmac,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const DEFAULT_DEV_SECRET = "noel-co-local-dev-auth-secret-change-in-prod";
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getAuthSecret() {
  return process.env.AUTH_SECRET?.trim() || DEFAULT_DEV_SECRET;
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string" || !storedHash.includes(":")) return false;
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;

  const derived = scryptSync(String(password), salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function createAuthToken(user) {
  const payload = {
    email: user.email || "",
    phone: user.phone || "",
    name: user.name,
    role: user.role || "user",
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyAuthToken(token) {
  if (typeof token !== "string" || !token.includes(".")) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expectedSig = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if ((!parsed?.email && !parsed?.phone) || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractBearerToken(request) {
  const header = request.headers?.authorization;
  if (typeof header !== "string") return "";
  const [scheme, token] = header.split(" ");
  if (!scheme || scheme.toLowerCase() !== "bearer" || !token) return "";
  return token.trim();
}

const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export function createOAuthState(data = {}) {
  const payload = {
    nonce: randomBytes(12).toString("hex"),
    wantsCreator: Boolean(data.wantsCreator),
    phone: typeof data.phone === "string" ? data.phone : "",
    returnOrigin:
      typeof data.returnOrigin === "string" ? data.returnOrigin : "",
    exp: Date.now() + OAUTH_STATE_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyOAuthState(state) {
  if (typeof state !== "string" || !state.includes(".")) return null;
  const [encoded, signature] = state.split(".");
  if (!encoded || !signature) return null;

  const expectedSig = createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    );
    if (typeof parsed?.exp !== "number" || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function normalizeEmail(value) {
  const clean = String(value || "")
    .trim()
    .toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return "";
  return clean;
}

export function normalizePhone(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const compact = raw.replace(/[\s\-().]/g, "");
  let normalized = compact;
  if (!normalized.startsWith("+")) {
    const defaultCc = (process.env.DEFAULT_PHONE_COUNTRY_CODE || "+91").trim();
    if (/^\d{10}$/.test(normalized) && /^\+\d{1,4}$/.test(defaultCc)) {
      normalized = `${defaultCc}${normalized}`;
    } else {
      return "";
    }
  }
  if (!/^\+[1-9]\d{7,14}$/.test(normalized)) return "";
  return normalized;
}

export function generateNumericOtp() {
  return String(randomInt(100000, 1000000));
}

export function hashOtp(channel, identifier, otp) {
  return createHmac("sha256", getAuthSecret())
    .update(`${channel}:${identifier}:${String(otp).trim()}`)
    .digest("hex");
}

export function verifyOtpHash(channel, identifier, otp, expectedHash) {
  if (typeof expectedHash !== "string" || !expectedHash) return false;
  const candidate = hashOtp(channel, identifier, otp);
  const a = Buffer.from(candidate, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}
