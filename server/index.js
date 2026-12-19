import { existsSync } from "node:fs";
import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import {
  createAuthToken,
  extractBearerToken,
  hashPassword,
  verifyAuthToken,
  verifyPassword,
} from "./auth.js";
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
await users.createIndex({ email: 1 }, { unique: true });

const designs = database.collection("invitation_designs");
await designs.createIndex({ slotId: 1 }, { unique: true });

const purchases = database.collection("invitation_purchases");
await purchases.createIndex({ userEmail: 1, templateId: 1 }, { unique: true });

const reports = database.collection("design_reports");

function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  return {
    email: userDoc.email,
    name: userDoc.name,
    role: userDoc.role || "user",
    status: userDoc.status || "active",
    studioName: userDoc.studioName || "",
    portfolioUrl: userDoc.portfolioUrl || "",
    bio: userDoc.bio || "",
    createdAt: userDoc.createdAt || null,
    lastLoginAt: userDoc.lastLoginAt || null,
  };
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
  if (!payload?.email) {
    request.authUser = null;
    next();
    return;
  }

  const userDoc = await users.findOne({ email: payload.email.toLowerCase() });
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
    email,
    password,
    wantsCreator = false,
    studioName = "",
    portfolioUrl = "",
    bio = "",
  } = request.body || {};

  const normalizedName = String(name || "").trim();
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (!normalizedName || normalizedName.length > 80) {
    response
      .status(400)
      .json({ error: "Name is required (80 characters or fewer)." });
    return;
  }
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    response.status(400).json({ error: "Please enter a valid email address." });
    return;
  }
  if (rawPassword.length < 6) {
    response
      .status(400)
      .json({ error: "Password must be at least 6 characters long." });
    return;
  }

  const existing = await users.findOne({ email: normalizedEmail });
  if (existing) {
    response
      .status(409)
      .json({ error: "An account with this email already exists." });
    return;
  }

  const now = new Date();
  const newUser = {
    email: normalizedEmail,
    name: normalizedName,
    passwordHash: hashPassword(rawPassword),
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
  const safeUser = sanitizeUser(newUser);
  const token = createAuthToken(safeUser);
  response.status(201).json({ token, user: safeUser });
});

app.post("/api/auth/login", async (request, response) => {
  const { email, password } = request.body || {};
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (!normalizedEmail || !rawPassword) {
    response.status(400).json({ error: "Email and password are required." });
    return;
  }

  const userDoc = await users.findOne({ email: normalizedEmail });
  if (!userDoc || !verifyPassword(rawPassword, userDoc.passwordHash)) {
    response.status(401).json({ error: "Invalid email or password." });
    return;
  }

  if (userDoc.status === "suspended") {
    response
      .status(403)
      .json({ error: "This account is suspended. Contact support." });
    return;
  }

  const now = new Date();
  await users.updateOne(
    { email: normalizedEmail },
    { $set: { lastLoginAt: now } },
  );

  const safeUser = sanitizeUser({ ...userDoc, lastLoginAt: now });
  const token = createAuthToken(safeUser);
  response.json({ token, user: safeUser });
});

app.get("/api/auth/me", requireAuth, (request, response) => {
  response.json({ user: sanitizeUser(request.authUser) });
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

  await users.updateOne(
    { email: request.authUser.email },
    {
      $set: {
        role: nextRole,
        studioName: cleanStudio,
        portfolioUrl: String(portfolioUrl || "").trim().slice(0, 300),
        bio: String(bio || "").trim().slice(0, 400),
        creatorAppliedAt: now,
      },
    },
  );

  const updated = await users.findOne({ email: request.authUser.email });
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
  const myDesigns = await designs
    .find(
      { ownerEmail: request.authUser.email },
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

    const isOwner = design.ownerEmail === request.authUser.email;
    const isAdmin = request.authUser.role === "admin";
    const isFree = Boolean(design.isBuiltIn) || Number(design.price ?? 149) === 0;
    const purchase = await purchases.findOne({
      userEmail: request.authUser.email,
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

  const existing = await designs.findOne({ slotId: validation.value.slotId });
  const isAdmin = request.authUser.role === "admin";
  if (existing && !isAdmin && existing.ownerEmail !== request.authUser.email) {
    response
      .status(403)
      .json({ error: "You can only edit your own submitted designs." });
    return;
  }

  const now = new Date();
  const nextStatus = isAdmin ? "approved" : "pending";
  const recordFields = {
    ...validation.value,
    ownerEmail: existing?.ownerEmail || request.authUser.email,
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

  const isAdmin = request.authUser.role === "admin";
  if (!isAdmin && existing.ownerEmail !== request.authUser.email) {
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
    reporterEmail: request.authUser.email,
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
  const targetEmail =
    requestedEmail && request.authUser.role === "admin"
      ? requestedEmail
      : request.authUser.email;

  const userPurchases = await purchases
    .find({ userEmail: targetEmail }, { projection: { _id: 0 } })
    .sort({ paidAt: -1 })
    .toArray();

  response.json(userPurchases);
});

app.post("/api/purchases/confirm", requireAuth, async (request, response) => {
  const { templateId, templateTitle, category, amount, paymentMethod } =
    request.body || {};

  const normalizedEmail = request.authUser.email;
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
