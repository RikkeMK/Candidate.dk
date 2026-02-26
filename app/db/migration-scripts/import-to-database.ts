import { MongoClient, ObjectId } from "mongodb";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env file manually
function loadEnv() {
  const envPath = path.join(__dirname, "../../../.env");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const match = line.match(/^([^=:#]+)=(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        if (!process.env[key]) {
          process.env[key] = value;
        }
      }
    });
  }
}

loadEnv();

// Convert Extended JSON format (with $oid, $date) to native types
function convertExtendedJson(obj: any): any {
  if (obj === null || obj === undefined) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => convertExtendedJson(item));
  }

  if (typeof obj === "object") {
    // Check if this is an ObjectId in Extended JSON format
    if (obj.$oid && typeof obj.$oid === "string") {
      return new ObjectId(obj.$oid);
    }

    // Check if this is a Date in Extended JSON format
    if (obj.$date) {
      // Handle both string format and $numberLong format
      if (typeof obj.$date === "string") {
        return new Date(obj.$date);
      } else if (obj.$date.$numberLong) {
        return new Date(parseInt(obj.$date.$numberLong));
      }
    }

    // Recursively convert all nested objects
    const converted: any = {};
    for (const [key, value] of Object.entries(obj)) {
      converted[key] = convertExtendedJson(value);
    }
    return converted;
  }

  return obj;
}

async function importToDatabase() {
  const uri = process.env.MIGRATION_DATABASE_URL;

  if (!uri) {
    console.error(
      "❌ Error: MIGRATION_DATABASE_URL not found in environment variables",
    );
    console.error("Please add it to your .env file");
    process.exit(1);
  }

  console.log("Starting database import...\n");
  console.log(`📡 Connecting to migration database...`);

  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("✓ Connected to database\n");

    const db = client.db();

    // Collection mappings: filename -> collection name
    const collections = {
      "users.json": "users",
      "candidates.json": "candidates",
      "recruiters.json": "recruiters",
      "questions.json": "prompts",
      "benefits.json": "benefits",
      "educations.json": "educations",
      "languages.json": "languages",
      "personalCompetences.json": "personalCompetences",
      "programs.json": "programs",
      "skills.json": "skills",
    };

    const dataDir = path.join(__dirname, "data/new-production");

    for (const [filename, collectionName] of Object.entries(collections)) {
      const filePath = path.join(dataDir, filename);

      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  Skipped ${filename} (file not found)`);
        continue;
      }

      console.log(`Importing ${filename} into ${collectionName}...`);

      // Read JSONL file (one JSON object per line)
      const fileContent = fs.readFileSync(filePath, "utf-8");
      const trimmedContent = fileContent.trim();

      // Short-circuit if file is empty or contains only whitespace
      if (!trimmedContent) {
        console.log(`  ⚠️  No documents found in ${filename}`);
        continue;
      }

      const lines = trimmedContent
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "");
      const documents = lines
        .map((line) => JSON.parse(line))
        .map((doc) => convertExtendedJson(doc));

      if (documents.length === 0) {
        console.log(`  ⚠️  No documents found in ${filename}`);
        continue;
      }

      // Drop existing collection to start fresh
      try {
        await db.collection(collectionName).drop();
        console.log(`  🗑️  Dropped existing collection`);
      } catch (error: any) {
        // Collection might not exist, that's okay
        if (error.codeName !== "NamespaceNotFound") {
          throw error;
        }
      }

      // Insert documents
      const result = await db.collection(collectionName).insertMany(documents);
      console.log(`  ✓ Inserted ${result.insertedCount} documents\n`);
    }

    console.log("✅ Database import completed successfully!");
    console.log(`📊 Database: ${db.databaseName}`);
  } catch (error) {
    console.error("❌ Error during import:", error);
    process.exit(1);
  } finally {
    await client.close();
    console.log("\n🔌 Disconnected from database");
  }
}

importToDatabase();
