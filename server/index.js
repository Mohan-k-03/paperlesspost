import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import {
  createAuthToken,
  createOAuthState,
  extractBearerToken,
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
import {
  getOtpDeliveryStatus,
  sendEmailOtp,
  sendSmsOtp,
} from "./otpDelivery.js";
import {
  evaluateDesignContent,
  isValidDesignId,
  validateDesign,
} from "./designValidation.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const mongoUri = process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is required. Copy .env.example to .env and configure it.",
  );
}

const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT / API_PORT must be a valid TCP port.");
}

const host =
  process.env.API_HOST?.trim() || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const allowedOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const client = new MongoClient(mongoUri);
await client.connect();

const database = client.db(process.env.MONGODB_DB?.trim() || "paperlesspost");

const users = database.collection("users");
let existingUserIndexes = [];
try {
  existingUserIndexes = await users.indexes();
} catch (error) {
  if (error?.code !== 26) throw error;
}
const oldEmailIdx = existingUserIndexes.find((idx) => idx.name === "email_1");
if (oldEmailIdx && !oldEmailIdx.sparse) {
  await users.dropIndex("email_1");
}
await users.createIndex({ email: 1 }, { unique: true, sparse: true });
await users.createIndex({ phone: 1 }, { unique: true, sparse: true });

const otpCodes = database.collection("otp_codes");
await otpCodes.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
await otpCodes.createIndex({ channel: 1, identifier: 1 }, { unique: true });

const pendingRegistrations = database.collection("pending_registrations");
await pendingRegistrations.createIndex({ expiresAt: 1 }, {
  expireAfterSeconds: 0,
});
await pendingRegistrations.createIndex({ pendingId: 1 }, { unique: true });

const designs = database.collection("invitation_designs");
await designs.createIndex({ slotId: 1 }, { unique: true });

const purchases = database.collection("invitation_purchases");
await purchases.createIndex({ userEmail: 1, templateId: 1 }, { unique: true });

const reports = database.collection("design_reports");

function getUserActorKey(userDoc) {
  return userDoc?.email || userDoc?.phone || "";
}

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  return {
    email: userDoc.email || "",
    phone: userDoc.phone || "",
    emailVerified: Boolean(userDoc.emailVerified),
    phoneVerified: Boolean(userDoc.phoneVerified),
    name: userDoc.name,
    role: userDoc.role || "user",
    status: userDoc.status || "active",
    authProvider: userDoc.authProvider || "password",
    avatarUrl: userDoc.avatarUrl || "",
    studioName: userDoc.studioName || "",
    portfolioUrl: userDoc.portfolioUrl || "",
    bio: userDoc.bio || "",
    createdAt: userDoc.createdAt || null,
    lastLoginAt: userDoc.lastLoginAt || null,
  };
}

function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173")
    .trim()
    .replace(/\/+$/, "");
  const redirectUri = (
    process.env.GOOGLE_REDIRECT_URI || `${frontendUrl}/api/auth/google/callback`
  ).trim();
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    frontendUrl,
    redirectUri,
  };
}

function resolveSafeReturnOrigin(candidateOrigin, fallbackOrigin) {
  if (typeof candidateOrigin !== "string" || !candidateOrigin.trim()) {
    return fallbackOrigin;
  }
  try {
    const parsed = new URL(candidateOrigin.trim());
    const isLocalhost =
      parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    const isAllowed =
      allowedOrigins.includes(parsed.origin) || parsed.origin === fallbackOrigin;
    if (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      (isLocalhost || isAllowed)
    ) {
      return parsed.origin;
    }
  } catch {
    // Ignore invalid URL
  }
  return fallbackOrigin;
}

async function ensureBootstrapAccounts() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@noelandco.com")
    .trim()
    .toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@1234";
  const now = new Date();

  const existingAdmin = await users.findOne({ role: "admin" });
  if (!existingAdmin) {
    await users.updateOne(
      { email: adminEmail },
      {
        $setOnInsert: {
          email: adminEmail,
          name: "Atelier Admin",
          passwordHash: hashPassword(adminPassword),
          role: "admin",
          status: "active",
          studioName: "Noel & Co. Moderation Desk",
          portfolioUrl: "",
          bio: "Platform administrator and content reviewer.",
          createdAt: now,
          lastLoginAt: now,
        },
      },
      { upsert: true },
    );
  }

  const demoEmail = "clara.vance@noelandco.com";
  await users.updateOne(
    { email: demoEmail },
    {
      $setOnInsert: {
        email: demoEmail,
        name: "Clara Vance",
        passwordHash: hashPassword("Atelier@1234"),
        role: "creator",
        status: "active",
        studioName: "Clara Vance Paperie",
        portfolioUrl: "",
        bio: "Atelier member and stationery contributor.",
        createdAt: now,
        lastLoginAt: now,
      },
    },
    { upsert: true },
  );
}

await ensureBootstrapAccounts();

const app = express();

app.use((request, response, next) => {
  const origin = request.headers.origin;
  if (allowedOrigins.includes("*")) {
    response.setHeader("Access-Control-Allow-Origin", "*");
  } else if (origin && allowedOrigins.includes(origin)) {
    response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader(
    "Access-Control-Allow-Methods",
    "GET,POST,PUT,PATCH,DELETE,OPTIONS",
  );
  response.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type,Authorization",
  );

  if (request.method === "OPTIONS") {
    response.status(204).end();
    return;
  }
  next();
});

app.use(express.json({ limit: "5mb" }));

async function attachAuthUser(request, _response, next) {
  const token = extractBearerToken(request);
  if (!token) {
    request.authUser = null;
    next();
    return;
  }

  const payload = verifyAuthToken(token);
  if (!payload?.email && !payload?.phone) {
    request.authUser = null;
    next();
    return;
  }

  const lookupQuery = payload.email
    ? { email: payload.email.toLowerCase() }
    : { phone: payload.phone };
  const userDoc = await users.findOne(lookupQuery);
  request.authUser = userDoc || null;
  next();
}

function requireAuth(request, response, next) {
  if (!request.authUser) {
    response.status(401).json({ error: "Please sign in to continue." });
    return;
  }
  if (request.authUser.status === "suspended") {
    response
      .status(403)
      .json({ error: "Your account has been suspended by an administrator." });
    return;
  }
  next();
}

function requireAdmin(request, response, next) {
  if (request.authUser?.role !== "admin") {
    response
      .status(403)
      .json({ error: "Administrator privileges are required." });
    return;
  }
  next();
}

app.use(attachAuthUser);

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

/* ============================================================================
 * AUTHENTICATION & CREATOR ONBOARDING
 * ========================================================================== */

app.post("/api/auth/register", async (request, response) => {
  const {
    name,
    email = "",
    phone = "",
    password,
    wantsCreator = false,
    studioName = "",
    portfolioUrl = "",
    bio = "",
  } = request.body || {};

  const normalizedName = String(name || "").trim();
  const normalizedEmail = email ? normalizeEmail(email) : "";
  const normalizedPhone = phone ? normalizePhone(phone) : "";
  const rawPassword = String(password || "");

  if (!normalizedName || normalizedName.length > 80) {
    response
      .status(400)
      .json({ error: "Name is required (80 characters or fewer)." });
    return;
  }
  if (!normalizedEmail) {
    response.status(400).json({ error: "Please enter a valid email address." });
    return;
  }
  if (phone && !normalizedPhone) {
    response.status(400).json({
      error: "Please enter a valid mobile number (e.g., +919876543210).",
    });
    return;
  }
  if (rawPassword.length < 6) {
    response
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
    return;
  }

  const existing = await users.findOne(
    normalizedPhone
      ? { $or: [{ email: normalizedEmail }, { phone: normalizedPhone }] }
      : { email: normalizedEmail },
  );
  if (existing) {
    const conflictField =
      existing.email === normalizedEmail ? "email address" : "mobile number";
    response.status(409).json({
      error: `An account with this ${conflictField} already exists.`,
    });
    return;
  }

  const emailVerification = await otpCodes.findOne({
    channel: "email",
    identifier: normalizedEmail,
  });
  if (
    !emailVerification?.verifiedAt ||
    new Date(emailVerification.verifiedAt).getTime() < Date.now() - 15 * 60 * 1000
  ) {
    response.status(400).json({
      error: "Please verify your email address before creating the account.",
    });
    return;
  }

  const now = new Date();
  const newUser = {
    email: normalizedEmail,
    phone: normalizedPhone,
    emailVerified: true,
    phoneVerified: false,
    name: normalizedName,
    passwordHash: hashPassword(rawPassword),
    authProvider: "password",
    role: wantsCreator ? "creator" : "user",
    status: "active",
    studioName: String(studioName || "").trim().slice(0, 100),
    portfolioUrl: String(portfolioUrl || "").trim().slice(0, 300),
    bio: String(bio || "").trim().slice(0, 400),
    creatorAppliedAt: wantsCreator ? now : null,
    createdAt: now,
    lastLoginAt: now,
  };
  await users.insertOne(newUser);
  await otpCodes.deleteOne({
    channel: "email",
    identifier: normalizedEmail,
  });
  const safeUser = sanitizeUser(newUser);
  const token = createAuthToken(safeUser);
  response.status(201).json({ token, user: safeUser });
});

app.post("/api/auth/register/email/verify", async (request, response) => {
  const email = normalizeEmail(String(request.body?.email || "").trim());
  const otp = String(request.body?.otp || "").trim();
  if (!email || !/^\d{6}$/.test(otp)) {
    response.status(400).json({
      error: "A valid email address and 6-digit OTP are required.",
    });
    return;
  }

  const record = await otpCodes.findOne({ channel: "email", identifier: email });
  if (
    !record ||
    new Date(record.expiresAt).getTime() < Date.now()
  ) {
    response.status(400).json({
      error: "Email OTP expired or not found. Request a new code.",
    });
    return;
  }
  if ((record.attempts || 0) >= 5) {
    response.status(429).json({
      error: "Too many failed attempts. Request a new email code.",
    });
    return;
  }
  if (!verifyOtpHash("email", email, otp, record.otpHash)) {
    await otpCodes.updateOne(
      { channel: "email", identifier: email },
      { $inc: { attempts: 1 } },
    );
    response.status(401).json({ error: "Incorrect email verification code." });
    return;
  }

  await otpCodes.updateOne(
    { channel: "email", identifier: email },
    { $set: { verifiedAt: new Date() } },
  );
  response.json({ verified: true, email });
});

app.post("/api/auth/register/resend", async (request, response) => {
  const pendingId = String(request.body?.pendingId || "").trim();
  const pending = await pendingRegistrations.findOne({ pendingId });
  if (!pending || new Date(pending.expiresAt).getTime() < Date.now()) {
    response.status(400).json({
      error: "Signup verification expired. Please create the account again.",
    });
    return;
  }

  const now = new Date();
  const existingCodes = await otpCodes
    .find({ channel: "email", identifier: pending.email })
    .toArray();
  const cooldownCode = existingCodes.find(
    (record) =>
      record.lastSentAt &&
      now.getTime() - new Date(record.lastSentAt).getTime() < 45_000,
  );
  if (cooldownCode) {
    const waitSeconds = Math.ceil(
      (45_000 -
        (now.getTime() - new Date(cooldownCode.lastSentAt).getTime())) /
        1000,
    );
    response.status(429).json({
      error: `Please wait ${waitSeconds}s before resending codes.`,
    });
    return;
  }

  const resendOtp = async (channel, identifier) => {
    const otp = generateNumericOtp();
    const otpHash = hashOtp(channel, identifier, otp);
    await otpCodes.updateOne(
      { channel, identifier },
      {
        $set: {
          channel,
          identifier,
          otpHash,
          attempts: 0,
          lastSentAt: now,
          expiresAt: new Date(now.getTime() + 5 * 60 * 1000),
        },
      },
      { upsert: true },
    );
    return channel === "email"
      ? sendEmailOtp({ to: identifier, otp })
      : sendSmsOtp({ to: identifier, otp });
  };

  try {
    await resendOtp("email", pending.email);
  } catch (err) {
    response.status(503).json({
      error: err?.message || "Could not resend the verification code.",
    });
    return;
  }

  await pendingRegistrations.updateOne(
    { pendingId },
    { $set: { expiresAt: new Date(now.getTime() + 15 * 60 * 1000) } },
  );
  response.json({ sent: true, expiresInSeconds: 900 });
});

app.post("/api/auth/register/verify", async (request, response) => {
  const pendingId = String(request.body?.pendingId || "").trim();
  const emailOtp = String(request.body?.emailOtp || "").trim();
  if (!pendingId || !/^\d{6}$/.test(emailOtp)) {
    response.status(400).json({
      error: "Enter the 6-digit email verification code.",
    });
    return;
  }

  const pending = await pendingRegistrations.findOne({ pendingId });
  if (!pending || new Date(pending.expiresAt).getTime() < Date.now()) {
    response.status(400).json({
      error: "Signup verification expired. Please create the account again.",
    });
    return;
  }

  const emailRecord = await otpCodes.findOne({
    channel: "email",
    identifier: pending.email,
  });
  if (
    !emailRecord ||
    new Date(emailRecord.expiresAt).getTime() < Date.now()
  ) {
    response.status(400).json({
      error: "A verification code expired. Please resend the codes.",
    });
    return;
  }

  if ((emailRecord.attempts || 0) >= 5) {
    response.status(429).json({
      error: "Too many failed attempts. Please resend the verification code.",
    });
    return;
  }

  if (!verifyOtpHash("email", pending.email, emailOtp, emailRecord.otpHash)) {
    await otpCodes.updateOne(
      { channel: "email", identifier: pending.email },
      { $inc: { attempts: 1 } },
    );
    response.status(401).json({ error: "Incorrect email verification code." });
    return;
  }
  const existing = await users.findOne({ email: pending.email });
  if (existing) {
    response.status(409).json({
      error: "An account with this email or mobile number already exists.",
    });
    return;
  }

  const now = new Date();
  const newUser = {
    email: pending.email,
    phone: pending.phone || "",
    emailVerified: true,
    phoneVerified: false,
    name: pending.name,
    passwordHash: pending.passwordHash,
    authProvider: "password",
    role: pending.wantsCreator ? "creator" : "user",
    status: "active",
    studioName: pending.studioName || "",
    portfolioUrl: pending.portfolioUrl || "",
    bio: pending.bio || "",
    creatorAppliedAt: pending.wantsCreator ? now : null,
    createdAt: now,
    lastLoginAt: now,
  };
  await users.insertOne(newUser);
  await pendingRegistrations.deleteOne({ pendingId });
  await otpCodes.deleteOne({
    channel: "email",
    identifier: pending.email,
  });
  const safeUser = sanitizeUser(newUser);
  const token = createAuthToken(safeUser);
  response.status(201).json({ token, user: safeUser });
});

app.post("/api/auth/login", async (request, response) => {
  const { email, identifier, password } = request.body || {};
  const rawIdentifier = String(identifier || email || "").trim();
  const rawPassword = String(password || "");

  if (!rawIdentifier || !rawPassword) {
    response
      .status(400)
      .json({ error: "Email or mobile number and password are required." });
    return;
  }

  const parsedEmail = normalizeEmail(rawIdentifier);
  const parsedPhone = !parsedEmail ? normalizePhone(rawIdentifier) : "";
  if (!parsedEmail && !parsedPhone) {
    response.status(400).json({
      error: "Enter a valid email address or mobile number.",
    });
    return;
  }

  const lookupQuery = parsedEmail
    ? { email: parsedEmail }
    : { phone: parsedPhone };
  const userDoc = await users.findOne(lookupQuery);

  if (userDoc && !userDoc.passwordHash) {
    if (userDoc.authProvider === "google") {
      response.status(400).json({
        error: "This account uses Google Sign-In. Click the Google icon below.",
      });
      return;
    }
    response.status(400).json({
      error: "This account uses OTP Sign-In. Use the Email or Mobile OTP button.",
    });
    return;
  }
  if (!userDoc || !verifyPassword(rawPassword, userDoc.passwordHash)) {
    response.status(401).json({ error: "Invalid credentials." });
    return;
  }

  if (userDoc.status === "suspended") {
    response
      .status(403)
      .json({ error: "This account is suspended. Contact support." });
    return;
  }

  const now = new Date();
  await users.updateOne(lookupQuery, { $set: { lastLoginAt: now } });

  const safeUser = sanitizeUser({ ...userDoc, lastLoginAt: now });
  const token = createAuthToken(safeUser);
  response.json({ token, user: safeUser });
});

app.get("/api/auth/me", requireAuth, (request, response) => {
  response.json({ user: sanitizeUser(request.authUser) });
});

app.post("/api/auth/complete-phone", requireAuth, async (request, response) => {
  const normalizedPhone = normalizePhone(request.body?.phone || "");
  if (!normalizedPhone) {
    response.status(400).json({
      error: "Please enter a valid mobile number (e.g., +919876543210).",
    });
    return;
  }

  const phoneOwner = await users.findOne({ phone: normalizedPhone });
  if (
    phoneOwner &&
    String(phoneOwner._id) !== String(request.authUser._id)
  ) {
    response.status(409).json({
      error: "This mobile number is already linked to another account.",
    });
    return;
  }

  await users.updateOne(
    { _id: request.authUser._id },
    { $set: { phone: normalizedPhone } },
  );

  const updated = await users.findOne({ _id: request.authUser._id });
  const safeUser = sanitizeUser(updated);
  const token = createAuthToken(safeUser);
  response.json({ token, user: safeUser });
});

app.get("/api/auth/google/status", (_request, response) => {
  const cfg = getGoogleOAuthConfig();
  response.json({
    configured: cfg.configured,
    redirectUri: cfg.redirectUri,
  });
});

app.get("/api/auth/google", (request, response) => {
  const cfg = getGoogleOAuthConfig();
  const returnOrigin = resolveSafeReturnOrigin(
    request.query.redirectOrigin,
    cfg.frontendUrl,
  );
  const wantsCreator = request.query.wantsCreator === "1";
  const normalizedPhone = request.query.phone
    ? normalizePhone(String(request.query.phone))
    : "";

  if (!cfg.configured) {
    const errorText = encodeURIComponent(
      "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to .env.",
    );
    response.redirect(`${returnOrigin}/?oauthError=${errorText}`);
    return;
  }

  const state = createOAuthState({
    wantsCreator,
    phone: normalizedPhone,
    returnOrigin,
  });
  const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authUrl.searchParams.set("client_id", cfg.clientId);
  authUrl.searchParams.set("redirect_uri", cfg.redirectUri);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("scope", "openid email profile");
  authUrl.searchParams.set("prompt", "select_account");
  authUrl.searchParams.set("state", state);

  response.redirect(authUrl.toString());
});

app.get("/api/auth/google/callback", async (request, response) => {
  const cfg = getGoogleOAuthConfig();
  const stateData = verifyOAuthState(String(request.query.state || ""));
  const returnOrigin = resolveSafeReturnOrigin(
    stateData?.returnOrigin,
    cfg.frontendUrl,
  );

  const failRedirect = (message) => {
    response.redirect(
      `${returnOrigin}/?oauthError=${encodeURIComponent(message)}`,
    );
  };

  if (!cfg.configured) {
    failRedirect("Google OAuth is not configured on the server.");
    return;
  }
  if (request.query.error) {
    failRedirect("Google sign-in was cancelled or denied.");
    return;
  }
  if (!stateData) {
    failRedirect("Invalid or expired Google OAuth session state.");
    return;
  }

  const code = String(request.query.code || "").trim();
  if (!code) {
    failRedirect("Missing Google authorization code.");
    return;
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: cfg.redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson?.access_token) {
      failRedirect(
        tokenJson?.error_description || "Failed to exchange Google auth code.",
      );
      return;
    }

    const profileRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      },
    );
    const profile = await profileRes.json();
    const email = String(profile?.email || "")
      .trim()
      .toLowerCase();

    if (!profileRes.ok || !email || profile.email_verified === false) {
      failRedirect("Could not verify your Google email address.");
      return;
    }

    const now = new Date();
    const existing = await users.findOne({ email });
    const statePhone = stateData.phone ? normalizePhone(stateData.phone) : "";
    let attachablePhone = "";
    if (statePhone) {
      const phoneOwner = await users.findOne({ phone: statePhone });
      if (
        !phoneOwner ||
        (existing && String(phoneOwner._id) === String(existing._id))
      ) {
        attachablePhone = statePhone;
      }
    }

    if (existing?.status === "suspended") {
      failRedirect("Your account has been suspended by an administrator.");
      return;
    }

    if (existing) {
      const nextRole =
        existing.role === "admin"
          ? "admin"
          : existing.role === "creator" || stateData.wantsCreator
            ? "creator"
            : "user";

      await users.updateOne(
        { email },
        {
          $set: {
            googleId: profile.sub || existing.googleId || "",
            avatarUrl: profile.picture || existing.avatarUrl || "",
            ...(attachablePhone && !existing.phone
              ? { phone: attachablePhone }
              : {}),
            authProvider: existing.passwordHash ? existing.authProvider : "google",
            role: nextRole,
            lastLoginAt: now,
          },
        },
      );
    } else {
      await users.insertOne({
        email,
        ...(attachablePhone ? { phone: attachablePhone } : {}),
        name: String(profile.name || email.split("@")[0]).trim(),
        passwordHash: "",
        authProvider: "google",
        googleId: profile.sub || "",
        avatarUrl: profile.picture || "",
        role: stateData.wantsCreator ? "creator" : "user",
        status: "active",
        studioName: "",
        portfolioUrl: "",
        bio: "",
        creatorAppliedAt: stateData.wantsCreator ? now : null,
        createdAt: now,
        lastLoginAt: now,
      });
    }

    const userDoc = await users.findOne({ email });
    const safeUser = sanitizeUser(userDoc);
    const token = createAuthToken(safeUser);
    response.redirect(`${returnOrigin}/?oauthToken=${encodeURIComponent(token)}`);
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    failRedirect("Google sign-in encountered an unexpected error.");
  }
});

app.get("/api/auth/otp/status", (_request, response) => {
  response.json(getOtpDeliveryStatus());
});

app.post("/api/auth/otp/request", async (request, response) => {
  const channel = String(request.body?.channel || "")
    .trim()
    .toLowerCase();
  const rawIdentifier = String(request.body?.identifier || "").trim();

  if (channel !== "email" && channel !== "sms") {
    response.status(400).json({ error: "OTP channel must be email or sms." });
    return;
  }

  const identifier =
    channel === "email"
      ? normalizeEmail(rawIdentifier)
      : normalizePhone(rawIdentifier);

  if (!identifier) {
    response.status(400).json({
      error:
        channel === "email"
          ? "Please enter a valid email address."
          : "Please enter a valid mobile number with country code (e.g., +919876543210).",
    });
    return;
  }

  const now = new Date();
  const existingOtp = await otpCodes.findOne({ channel, identifier });
  if (existingOtp?.lastSentAt) {
    const elapsedMs = now.getTime() - new Date(existingOtp.lastSentAt).getTime();
    if (elapsedMs < 45_000) {
      const waitSeconds = Math.ceil((45_000 - elapsedMs) / 1000);
      response.status(429).json({
        error: `Please wait ${waitSeconds}s before requesting another OTP.`,
      });
      return;
    }
  }

  const otp = generateNumericOtp();
  const otpHash = hashOtp(channel, identifier, otp);
  const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

  await otpCodes.updateOne(
    { channel, identifier },
    {
      $set: {
        channel,
        identifier,
        otpHash,
        attempts: 0,
        lastSentAt: now,
        expiresAt,
      },
    },
    { upsert: true },
  );

  try {
    const delivery =
      channel === "email"
        ? await sendEmailOtp({ to: identifier, otp })
        : await sendSmsOtp({ to: identifier, otp });

    response.json({
      sent: true,
      channel,
      identifier,
      provider: delivery.provider,
      expiresInSeconds: 300,
    });
  } catch (err) {
    await otpCodes.deleteOne({ channel, identifier });
    response.status(503).json({
      error: err?.message || "Could not deliver OTP right now.",
    });
  }
});

app.post("/api/auth/otp/verify", async (request, response) => {
  const channel = String(request.body?.channel || "")
    .trim()
    .toLowerCase();
  const rawIdentifier = String(request.body?.identifier || "").trim();
  const otp = String(request.body?.otp || "").trim();
  const {
    name = "",
    wantsCreator = false,
    studioName = "",
    portfolioUrl = "",
    bio = "",
  } = request.body || {};

  if (channel !== "email" && channel !== "sms") {
    response.status(400).json({ error: "OTP channel must be email or sms." });
    return;
  }

  const identifier =
    channel === "email"
      ? normalizeEmail(rawIdentifier)
      : normalizePhone(rawIdentifier);

  if (!identifier || !/^\d{6}$/.test(otp)) {
    response
      .status(400)
      .json({ error: "Valid email/mobile number and 6-digit OTP are required." });
    return;
  }

  const record = await otpCodes.findOne({ channel, identifier });
  if (!record || new Date(record.expiresAt).getTime() < Date.now()) {
    await otpCodes.deleteOne({ channel, identifier });
    response.status(400).json({ error: "OTP expired or not found. Request a new one." });
    return;
  }

  if ((record.attempts || 0) >= 5) {
    await otpCodes.deleteOne({ channel, identifier });
    response
      .status(429)
      .json({ error: "Too many failed OTP attempts. Please request a new code." });
    return;
  }

  if (!verifyOtpHash(channel, identifier, otp, record.otpHash)) {
    await otpCodes.updateOne(
      { channel, identifier },
      { $inc: { attempts: 1 } },
    );
    response.status(401).json({ error: "Incorrect OTP code." });
    return;
  }

  await otpCodes.deleteOne({ channel, identifier });

  const now = new Date();
  const userQuery =
    channel === "email" ? { email: identifier } : { phone: identifier };
  let userDoc = await users.findOne(userQuery);

  if (userDoc?.status === "suspended") {
    response
      .status(403)
      .json({ error: "This account is suspended. Contact support." });
    return;
  }

  if (userDoc) {
    const nextRole =
      userDoc.role === "admin"
        ? "admin"
        : userDoc.role === "creator" || wantsCreator
          ? "creator"
          : "user";

    await users.updateOne(
      userQuery,
      {
        $set: {
          role: nextRole,
          ...(channel === "email"
            ? { emailVerified: true }
            : { phoneVerified: true }),
          lastLoginAt: now,
        },
      },
    );
  } else {
    const fallbackName =
      String(name || "").trim() ||
      (channel === "email"
        ? identifier.split("@")[0]
        : `Guest ${identifier.slice(-4)}`);

    const newUser = {
      ...(channel === "email"
        ? { email: identifier, emailVerified: true, phoneVerified: false }
        : { phone: identifier, phoneVerified: true, emailVerified: false }),
      name: fallbackName.slice(0, 80),
      passwordHash: "",
      authProvider: channel === "sms" ? "sms-otp" : "email-otp",
      role: wantsCreator ? "creator" : "user",
      status: "active",
      studioName: String(studioName || "").trim().slice(0, 100),
      portfolioUrl: String(portfolioUrl || "").trim().slice(0, 300),
      bio: String(bio || "").trim().slice(0, 400),
      creatorAppliedAt: wantsCreator ? now : null,
      createdAt: now,
      lastLoginAt: now,
    };

    await users.insertOne(newUser);
  }

  userDoc = await users.findOne(userQuery);
  const safeUser = sanitizeUser(userDoc);
  const token = createAuthToken(safeUser);
  response.json({ token, user: safeUser });
});

app.post("/api/creator/apply", requireAuth, async (request, response) => {
  const { studioName, portfolioUrl = "", bio = "" } = request.body || {};
  const cleanStudio = String(studioName || "").trim();
  if (!cleanStudio || cleanStudio.length > 100) {
    response.status(400).json({ error: "Please provide your studio or creator name." });
    return;
  }

  const nextRole =
    request.authUser.role === "admin" ? "admin" : "creator";
  const now = new Date();
  const actorQuery = request.authUser.email
    ? { email: request.authUser.email }
    : { phone: request.authUser.phone };

  await users.updateOne(actorQuery, {
    $set: {
      role: nextRole,
      studioName: cleanStudio,
      portfolioUrl: String(portfolioUrl || "").trim().slice(0, 300),
      bio: String(bio || "").trim().slice(0, 400),
      creatorAppliedAt: now,
    },
  });

  const updated = await users.findOne(actorQuery);
  const safeUser = sanitizeUser(updated);
  const token = createAuthToken(safeUser);
  response.json({ token, user: safeUser });
});

/* ============================================================================
 * INVITATION DESIGNS, MODERATION & PROTECTED ORIGINAL ACCESS
 * ========================================================================== */

app.get("/api/designs", async (request, response) => {
  const category =
    typeof request.query.category === "string"
      ? request.query.category.trim()
      : "";

  const statusFilter = {
    $or: [{ status: "approved" }, { status: { $exists: false } }],
  };
  const filter =
    category && category !== "all"
      ? { $and: [statusFilter, { category }] }
      : statusFilter;

  const savedDesigns = await designs
    .find(filter, { projection: { _id: 0, originalAssetUrl: 0 } })
    .sort({ isBuiltIn: -1, category: 1, slotNumber: 1, slotId: 1 })
    .toArray();

  response.json(savedDesigns);
});

app.get("/api/designs/mine", requireAuth, async (request, response) => {
  const actorKey = getUserActorKey(request.authUser);
  const myDesigns = await designs
    .find(
      { ownerEmail: actorKey },
      { projection: { _id: 0 } },
    )
    .sort({ updatedAt: -1 })
    .toArray();

  response.json(myDesigns);
});

app.get(
  "/api/designs/:slotId/original",
  requireAuth,
  async (request, response) => {
    const slotId = String(request.params.slotId || "").trim();
    if (!isValidDesignId(slotId)) {
      response.status(400).json({ error: "Invalid design ID." });
      return;
    }

    const design = await designs.findOne({ slotId }, { projection: { _id: 0 } });
    if (!design) {
      response.status(404).json({ error: "Design not found." });
      return;
    }

    const actorKey = getUserActorKey(request.authUser);
    const isOwner = design.ownerEmail === actorKey;
    const isAdmin = request.authUser.role === "admin";
    const isFree = Boolean(design.isBuiltIn) || Number(design.price ?? 149) === 0;
    const purchase = await purchases.findOne({
      userEmail: actorKey,
      templateId: slotId,
    });

    if (!isOwner && !isAdmin && !isFree && !purchase) {
      response.status(403).json({
        error:
          "Purchase or unlock this invitation to access the original high-res asset.",
      });
      return;
    }

    response.json({
      slotId: design.slotId,
      title: design.title,
      originalAssetUrl: design.originalAssetUrl || design.assetUrl,
      textZones: design.textZones || [],
      photoSlot: design.photoSlot || null,
    });
  },
);

async function handleUpsertDesign(slotId, request, response, createdStatus = 200) {
  const validation = validateDesign(slotId, request.body);
  if (validation.error) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const evaluation = evaluateDesignContent(validation.value);
  if (!evaluation.passed) {
    response.status(400).json({
      error: `Submission blocked by automated content check (${evaluation.flaggedTerms.join(", ")}).`,
    });
    return;
  }

  const actorKey = getUserActorKey(request.authUser);
  const existing = await designs.findOne({ slotId: validation.value.slotId });
  const isAdmin = request.authUser.role === "admin";
  if (existing && !isAdmin && existing.ownerEmail !== actorKey) {
    response
      .status(403)
      .json({ error: "You can only edit your own submitted designs." });
    return;
  }

  const now = new Date();
  const nextStatus = isAdmin ? "approved" : "pending";
  const resolvedDesignerName =
    validation.value.designerName ||
    existing?.designerName ||
    (validation.value.isBuiltIn
      ? "Noel & Co."
      : request.authUser.studioName || request.authUser.name || "Noel & Co.");

  const recordFields = {
    ...validation.value,
    designerName: resolvedDesignerName,
    ownerEmail: existing?.ownerEmail || actorKey,
    ownerName: existing?.ownerName || request.authUser.name,
    status: nextStatus,
    moderationNote:
      nextStatus === "approved"
        ? existing?.moderationNote || "Approved"
        : "Awaiting administrator review.",
    evaluation,
    updatedAt: now,
  };

  await designs.updateOne(
    { slotId: validation.value.slotId },
    {
      $set: recordFields,
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  const savedDesign = await designs.findOne(
    { slotId: validation.value.slotId },
    { projection: { _id: 0 } },
  );
  if (!savedDesign) {
    throw new Error("Saved design was not found after the database update.");
  }

  response.status(createdStatus).json(savedDesign);
}

app.get("/api/media/cloudinary/status", (_request, response) => {
  const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();
  response.json({
    configured: Boolean(cloudName && apiKey && apiSecret),
    cloudName: cloudName || "",
  });
});

app.post("/api/media/cloudinary/signature", requireAuth, (request, response) => {
  const cloudName = String(process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(process.env.CLOUDINARY_API_SECRET || "").trim();

  if (!cloudName || !apiKey || !apiSecret) {
    response.status(501).json({
      error:
        "Signed Cloudinary upload is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env (or set VITE_CLOUDINARY_UPLOAD_PRESET).",
    });
    return;
  }

  const rawCategory = String(request.body?.category || "general")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "");
  const resourceType =
    String(request.body?.resourceType || "image").toLowerCase() === "video"
      ? "video"
      : "image";
  const folder = `noel-and-co/designs/${rawCategory || "general"}`;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = createHash("sha1")
    .update(`${paramsToSign}${apiSecret}`)
    .digest("hex");

  response.json({
    cloudName,
    apiKey,
    folder,
    resourceType,
    timestamp,
    signature,
  });
});

app.post("/api/designs", requireAuth, async (request, response) => {
  const body = request.body || {};
  const categorySlug =
    typeof body.category === "string" && body.category.trim()
      ? body.category.trim()
      : "holiday";
  const slotId =
    typeof body.slotId === "string" && body.slotId.trim()
      ? body.slotId.trim()
      : typeof body.id === "string" && body.id.trim()
        ? body.id.trim()
        : `${categorySlug}-custom-${Date.now()}`;

  await handleUpsertDesign(slotId, request, response, 201);
});

app.post("/api/designs/seed", async (request, response) => {
  const incoming = request.body?.designs;
  if (!Array.isArray(incoming) || incoming.length === 0 || incoming.length > 100) {
    response
      .status(400)
      .json({ error: "Provide between 1 and 100 designs to seed." });
    return;
  }

  const operations = [];
  const now = new Date();

  for (const item of incoming) {
    const slotId = item?.slotId || item?.id || "";
    const validation = validateDesign(slotId, item);
    if (validation.error) {
      response.status(400).json({
        error: `Invalid seed design "${slotId}": ${validation.error}`,
      });
      return;
    }

    operations.push({
      updateOne: {
        filter: { slotId: validation.value.slotId },
        update: {
          $setOnInsert: {
            ...validation.value,
            ownerEmail: "atelier@noelandco.com",
            ownerName: "Noel & Co. Atelier",
            status: "approved",
            moderationNote: "Official Atelier Collection",
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    });
  }

  const result = await designs.bulkWrite(operations, { ordered: false });
  const allDesigns = await designs
    .find(
      { $or: [{ status: "approved" }, { status: { $exists: false } }] },
      { projection: { _id: 0, originalAssetUrl: 0 } },
    )
    .sort({ isBuiltIn: -1, category: 1, slotNumber: 1, slotId: 1 })
    .toArray();

  response.status(200).json({
    inserted: result.upsertedCount,
    designs: allDesigns,
  });
});

app.put("/api/designs/:slotId", requireAuth, async (request, response) => {
  await handleUpsertDesign(request.params.slotId, request, response, 200);
});

app.delete("/api/designs/:slotId", requireAuth, async (request, response) => {
  const slotId = String(request.params.slotId || "").trim();
  if (!isValidDesignId(slotId)) {
    response.status(400).json({ error: "Invalid design ID." });
    return;
  }

  const existing = await designs.findOne({ slotId });
  if (!existing) {
    response.status(204).end();
    return;
  }

  const actorKey = getUserActorKey(request.authUser);
  const isAdmin = request.authUser.role === "admin";
  if (!isAdmin && existing.ownerEmail !== actorKey) {
    response
      .status(403)
      .json({ error: "You can only delete your own submitted designs." });
    return;
  }

  await designs.deleteOne({ slotId });
  response.status(204).end();
});

app.post("/api/designs/:slotId/report", requireAuth, async (request, response) => {
  const slotId = String(request.params.slotId || "").trim();
  if (!isValidDesignId(slotId)) {
    response.status(400).json({ error: "Invalid design ID." });
    return;
  }
  const reason = String(request.body?.reason || "").trim();
  if (!reason || reason.length > 500) {
    response
      .status(400)
      .json({ error: "Please provide a reason (500 characters or fewer)." });
    return;
  }

  const reportDoc = {
    slotId,
    reporterEmail: getUserActorKey(request.authUser),
    reporterName: request.authUser.name,
    reason,
    status: "open",
    createdAt: new Date(),
  };
  await reports.insertOne(reportDoc);
  response.status(201).json({ message: "Report submitted for admin review." });
});

/* ============================================================================
 * PURCHASES
 * ========================================================================== */

app.get("/api/purchases", requireAuth, async (request, response) => {
  const requestedEmail = String(request.query.email || "")
    .trim()
    .toLowerCase();
  const actorKey = getUserActorKey(request.authUser);
  const targetEmail =
    requestedEmail && request.authUser.role === "admin"
      ? requestedEmail
      : actorKey;

  const userPurchases = await purchases
    .find({ userEmail: targetEmail }, { projection: { _id: 0 } })
    .sort({ paidAt: -1 })
    .toArray();

  response.json(userPurchases);
});

app.post("/api/purchases/confirm", requireAuth, async (request, response) => {
  const { templateId, templateTitle, category, amount, paymentMethod } =
    request.body || {};

  const normalizedEmail = getUserActorKey(request.authUser);
  const normalizedTemplateId = String(templateId || "").trim();

  if (!normalizedTemplateId) {
    response.status(400).json({ error: "templateId is required." });
    return;
  }

  const record = {
    userEmail: normalizedEmail,
    templateId: normalizedTemplateId,
    templateTitle: String(templateTitle || "Noel & Co. Invitation").trim(),
    category: String(category || "holiday").trim(),
    amount: Math.max(0, Number(amount) || 149),
    paymentMethod: String(paymentMethod || "Demo Checkout").trim(),
    paymentId: `demo_txn_${Date.now()}`,
    paidAt: new Date(),
  };

  await purchases.updateOne(
    { userEmail: normalizedEmail, templateId: normalizedTemplateId },
    { $set: record },
    { upsert: true },
  );

  response.status(201).json(record);
});

/* ============================================================================
 * ADMIN CONTROL ENDPOINTS
 * ========================================================================== */

app.get(
  "/api/admin/overview",
  requireAuth,
  requireAdmin,
  async (_request, response) => {
    const [
      totalUsers,
      totalCreators,
      pendingDesigns,
      approvedDesigns,
      rejectedDesigns,
      totalPurchases,
      openReports,
    ] = await Promise.all([
      users.countDocuments(),
      users.countDocuments({ role: "creator" }),
      designs.countDocuments({ status: "pending" }),
      designs.countDocuments({
        $or: [{ status: "approved" }, { status: { $exists: false } }],
      }),
      designs.countDocuments({ status: "rejected" }),
      purchases.countDocuments(),
      reports.countDocuments({ status: "open" }),
    ]);

    response.json({
      totalUsers,
      totalCreators,
      pendingDesigns,
      approvedDesigns,
      rejectedDesigns,
      totalPurchases,
      openReports,
    });
  },
);

app.get(
  "/api/admin/designs",
  requireAuth,
  requireAdmin,
  async (request, response) => {
    const status =
      typeof request.query.status === "string"
        ? request.query.status.trim()
        : "";
    const filter =
      status && ["pending", "approved", "rejected"].includes(status)
        ? status === "approved"
          ? { $or: [{ status: "approved" }, { status: { $exists: false } }] }
          : { status }
        : {};

    const allDesigns = await designs
      .find(filter, { projection: { _id: 0 } })
      .sort({ updatedAt: -1 })
      .toArray();

    response.json(allDesigns);
  },
);

app.patch(
  "/api/admin/designs/:slotId/moderate",
  requireAuth,
  requireAdmin,
  async (request, response) => {
    const slotId = String(request.params.slotId || "").trim();
    if (!isValidDesignId(slotId)) {
      response.status(400).json({ error: "Invalid design ID." });
      return;
    }

    const status = String(request.body?.status || "").trim();
    if (!["pending", "approved", "rejected"].includes(status)) {
      response
        .status(400)
        .json({ error: "status must be pending, approved, or rejected." });
      return;
    }

    const moderationNote = String(request.body?.moderationNote || "").trim().slice(0, 500);
    const now = new Date();

    const result = await designs.updateOne(
      { slotId },
      {
        $set: {
          status,
          moderationNote:
            moderationNote ||
            (status === "approved"
              ? "Approved by administrator."
              : status === "rejected"
                ? "Rejected by administrator."
                : "Pending review."),
          moderatedBy: request.authUser.email,
          moderatedAt: now,
          updatedAt: now,
        },
      },
    );

    if (result.matchedCount === 0) {
      response.status(404).json({ error: "Design not found." });
      return;
    }

    const updated = await designs.findOne({ slotId }, { projection: { _id: 0 } });
    response.json(updated);
  },
);

app.get(
  "/api/admin/users",
  requireAuth,
  requireAdmin,
  async (_request, response) => {
    const [allUsers, uploadStats, purchaseStats] = await Promise.all([
      users
        .find({}, { projection: { _id: 0, passwordHash: 0 } })
        .sort({ createdAt: -1 })
        .toArray(),
      designs
        .aggregate([
          { $match: { ownerEmail: { $exists: true } } },
          { $group: { _id: "$ownerEmail", count: { $sum: 1 } } },
        ])
        .toArray(),
      purchases
        .aggregate([
          { $group: { _id: "$userEmail", count: { $sum: 1 } } },
        ])
        .toArray(),
    ]);

    const uploadMap = new Map(uploadStats.map((u) => [u._id, u.count]));
    const purchaseMap = new Map(purchaseStats.map((p) => [p._id, p.count]));

    response.json(
      allUsers.map((u) => ({
        ...sanitizeUser(u),
        uploadCount: uploadMap.get(u.email) || 0,
        purchaseCount: purchaseMap.get(u.email) || 0,
      })),
    );
  },
);

app.patch(
  "/api/admin/users/:email",
  requireAuth,
  requireAdmin,
  async (request, response) => {
    const targetEmail = String(request.params.email || "")
      .trim()
      .toLowerCase();
    if (!targetEmail) {
      response.status(400).json({ error: "Target email is required." });
      return;
    }

    const updates = {};
    if (request.body?.role !== undefined) {
      const role = String(request.body.role).trim();
      if (!["user", "creator", "admin"].includes(role)) {
        response.status(400).json({ error: "Invalid user role." });
        return;
      }
      updates.role = role;
    }
    if (request.body?.status !== undefined) {
      const status = String(request.body.status).trim();
      if (!["active", "suspended"].includes(status)) {
        response.status(400).json({ error: "Invalid account status." });
        return;
      }
      if (targetEmail === request.authUser.email && status === "suspended") {
        response
          .status(400)
          .json({ error: "You cannot suspend your own admin account." });
        return;
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      response.status(400).json({ error: "No updates provided." });
      return;
    }

    const result = await users.updateOne(
      { email: targetEmail },
      { $set: updates },
    );
    if (result.matchedCount === 0) {
      response.status(404).json({ error: "User not found." });
      return;
    }

    const updated = await users.findOne(
      { email: targetEmail },
      { projection: { _id: 0, passwordHash: 0 } },
    );
    response.json(sanitizeUser(updated));
  },
);

app.get(
  "/api/admin/reports",
  requireAuth,
  requireAdmin,
  async (_request, response) => {
    const allReports = await reports
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    response.json(
      allReports.map((r) => ({
        ...r,
        id: String(r._id),
        _id: undefined,
      })),
    );
  },
);

app.patch(
  "/api/admin/reports/:id",
  requireAuth,
  requireAdmin,
  async (request, response) => {
    let objectId;
    try {
      objectId = new ObjectId(request.params.id);
    } catch {
      response.status(400).json({ error: "Invalid report ID." });
      return;
    }

    const status = String(request.body?.status || "").trim();
    if (!["open", "resolved", "dismissed"].includes(status)) {
      response
        .status(400)
        .json({ error: "status must be open, resolved, or dismissed." });
      return;
    }

    await reports.updateOne(
      { _id: objectId },
      {
        $set: {
          status,
          resolvedBy: request.authUser.email,
          resolvedAt: new Date(),
        },
      },
    );

    response.json({ id: request.params.id, status });
  },
);

app.use("/api", (_request, response) => {
  response.status(404).json({ error: "API route not found." });
});

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  console.error("Invitation API request failed:", error);
  const status = Number.isInteger(error.status) ? error.status : 500;
  response.status(status).json({
    error:
      status === 413
        ? "Request body is too large."
        : "Request could not be completed.",
  });
});

app.listen(port, host, () => {
  console.log(`Invitation API listening on http://${host}:${port}`);
});
