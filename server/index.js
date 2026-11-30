import { existsSync } from "node:fs";
import express from "express";
import { MongoClient } from "mongodb";
import {
  isCustomDesignSlot,
  validateDesign,
} from "./designValidation.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const mongoUri = process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure it.");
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
    error: status === 413 ? "Request body is too large." : "Request could not be completed.",
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Invitation API listening on http://127.0.0.1:${port}`);
});
