import { existsSync } from "node:fs";
import express from "express";
import { MongoClient } from "mongodb";
import { isCustomDesignSlot, validateDesign } from "./designValidation.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const mongoUri = process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is required. Copy .env.example to .env and configure it.",
  );
}

const port = Number(process.env.API_PORT ?? 3001);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("API_PORT must be a valid TCP port.");
}

const client = new MongoClient(mongoUri);
await client.connect();

const database = client.db(process.env.MONGODB_DB?.trim() || "paperlesspost");
const designs = database.collection("invitation_designs");
await designs.createIndex({ slotId: 1 }, { unique: true });

const purchases = database.collection("invitation_purchases");
await purchases.createIndex({ userEmail: 1, templateId: 1 }, { unique: true });

const app = express();
app.use(express.json({ limit: "32kb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/designs", async (_request, response) => {
  const savedDesigns = await designs
    .find({}, { projection: { _id: 0 } })
    .sort({ category: 1, slotId: 1 })
    .toArray();

  response.json(savedDesigns);
});

app.put("/api/designs/:slotId", async (request, response) => {
  const validation = validateDesign(request.params.slotId, request.body);
  if (validation.error) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const now = new Date();
  await designs.updateOne(
    { slotId: request.params.slotId },
    {
      $set: { ...validation.value, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );

  const savedDesign = await designs.findOne(
    { slotId: request.params.slotId },
    { projection: { _id: 0 } },
  );
  if (!savedDesign) {
    throw new Error("Saved design was not found after the database update.");
  }

  response.json(savedDesign);
});

app.delete("/api/designs/:slotId", async (request, response) => {
  if (!isCustomDesignSlot(request.params.slotId)) {
    response.status(400).json({ error: "Unknown custom invitation slot." });
    return;
  }

  await designs.deleteOne({ slotId: request.params.slotId });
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

app.listen(port, "127.0.0.1", () => {
  console.log(`Invitation API listening on http://127.0.0.1:${port}`);
});
