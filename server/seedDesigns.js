import { existsSync } from "node:fs";
import { MongoClient } from "mongodb";
import { validateDesign } from "./designValidation.js";
import { NEW_YEAR_INVITATION_TEMPLATES } from "../src/newYearDesigns.js";
import { BABY_SHOWER_INVITATION_TEMPLATES } from "../src/babyShowerDesigns.js";

if (existsSync(".env")) {
  process.loadEnvFile();
}

const mongoUri = process.env.MONGODB_URI?.trim();
if (!mongoUri) {
  throw new Error(
    "MONGODB_URI is required. Copy .env.example to .env and configure it.",
  );
}

const client = new MongoClient(mongoUri);
await client.connect();

try {
  const database = client.db(process.env.MONGODB_DB?.trim() || "paperlesspost");
  const designs = database.collection("invitation_designs");
  await designs.createIndex({ slotId: 1 }, { unique: true });

  const now = new Date();
  const operations = [];

  const templates = [
    ...NEW_YEAR_INVITATION_TEMPLATES,
    ...BABY_SHOWER_INVITATION_TEMPLATES,
  ];

  for (const template of templates) {
    const validation = validateDesign(template.id, template);
    if (validation.error) {
      throw new Error(
        `Invalid template "${template.id}": ${validation.error}`,
      );
    }

    operations.push({
      updateOne: {
        filter: { slotId: validation.value.slotId },
        update: {
          $set: { ...validation.value, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        upsert: true,
      },
    });
  }

  const result = await designs.bulkWrite(operations, { ordered: false });
  const totalCount = await designs.countDocuments();
  console.log(
    `Seeded ${operations.length} New Year and Baby Shower designs into MongoDB (inserted: ${result.upsertedCount}, updated: ${result.modifiedCount}, total in collection: ${totalCount}).`,
  );
} finally {
  await client.close();
}
