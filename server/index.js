import { existsSync } from "node:fs";
import express from "express";
import { MongoClient } from "mongodb";
import { isValidDesignId, validateDesign } from "./designValidation.js";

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

const host = process.env.API_HOST?.trim() || "0.0.0.0";
const allowedOrigins = (process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const client = new MongoClient(mongoUri);
await client.connect();

const database = client.db(process.env.MONGODB_DB?.trim() || "paperlesspost");
const designs = database.collection("invitation_designs");
await designs.createIndex({ slotId: 1 }, { unique: true });

const purchases = database.collection("invitation_purchases");
await purchases.createIndex({ userEmail: 1, templateId: 1 }, { unique: true });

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
    "GET,POST,PUT,DELETE,OPTIONS",
  );
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (request.method === "OPTIONS") {
    response.status(204).end();
    return;
  }
  next();
});

app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/designs", async (request, response) => {
  const category =
    typeof request.query.category === "string"
      ? request.query.category.trim()
      : "";
  const filter = category && category !== "all" ? { category } : {};

  const savedDesigns = await designs
    .find(filter, { projection: { _id: 0 } })
    .sort({ isBuiltIn: -1, category: 1, slotNumber: 1, slotId: 1 })
    .toArray();

  response.json(savedDesigns);
});

app.post("/api/designs", async (request, response) => {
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

  const validation = validateDesign(slotId, body);
  if (validation.error) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const now = new Date();
  await designs.updateOne(
    { slotId: validation.value.slotId },
    {
      $set: { ...validation.value, updatedAt: now },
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

  response.status(201).json(savedDesign);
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
    .find({}, { projection: { _id: 0 } })
    .sort({ isBuiltIn: -1, category: 1, slotNumber: 1, slotId: 1 })
    .toArray();

  response.status(200).json({
    inserted: result.upsertedCount,
    designs: allDesigns,
  });
});

app.put("/api/designs/:slotId", async (request, response) => {
  const validation = validateDesign(request.params.slotId, request.body);
  if (validation.error) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const now = new Date();
  await designs.updateOne(
    { slotId: validation.value.slotId },
    {
      $set: { ...validation.value, updatedAt: now },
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

  response.json(savedDesign);
});

app.delete("/api/designs/:slotId", async (request, response) => {
  if (!isValidDesignId(request.params.slotId)) {
    response.status(400).json({ error: "Invalid design ID." });
    return;
  }

  await designs.deleteOne({ slotId: request.params.slotId.trim() });
  response.status(204).end();
});

app.get("/api/purchases", async (request, response) => {
  const email = String(request.query.email || "")
    .trim()
    .toLowerCase();
  if (!email) {
    response.status(400).json({ error: "User email is required." });
    return;
  }

  const userPurchases = await purchases
    .find({ userEmail: email }, { projection: { _id: 0 } })
    .sort({ paidAt: -1 })
    .toArray();

  response.json(userPurchases);
});

app.post("/api/purchases/confirm", async (request, response) => {
  const {
    userEmail,
    templateId,
    templateTitle,
    category,
    amount,
    paymentMethod,
  } = request.body || {};

  const normalizedEmail = String(userEmail || "")
    .trim()
    .toLowerCase();
  const normalizedTemplateId = String(templateId || "").trim();

  if (!normalizedEmail || !normalizedTemplateId) {
    response
      .status(400)
      .json({ error: "userEmail and templateId are required." });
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
