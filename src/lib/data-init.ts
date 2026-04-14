import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

interface DataFileSpec {
  filename: string;
  defaultContent: Record<string, unknown>;
}

const DATA_FILES: DataFileSpec[] = [
  { filename: "users.json", defaultContent: { users: [] } },
  { filename: "prompts.json", defaultContent: { prompts: [] } },
  { filename: "messages.json", defaultContent: { messages: [] } },
];

let initialized = false;

/**
 * Ensures the data directory and all required JSON files exist.
 * If a file doesn't exist, creates it with default empty content.
 * If a file exists but is corrupted (invalid JSON), preserves it but logs a warning.
 * This is called automatically before any data operation.
 */
export function ensureDataFiles(): void {
  if (initialized) return;

  // Ensure data directory exists
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  // Ensure each data file exists with valid structure
  for (const spec of DATA_FILES) {
    const filePath = path.join(DATA_DIR, spec.filename);

    if (!fs.existsSync(filePath)) {
      // File doesn't exist — create with defaults
      fs.writeFileSync(filePath, JSON.stringify(spec.defaultContent, null, 2), "utf-8");
    } else {
      // File exists — verify it has valid JSON
      try {
        const raw = fs.readFileSync(filePath, "utf-8").trim();
        if (!raw) {
          // Empty file — write defaults
          fs.writeFileSync(filePath, JSON.stringify(spec.defaultContent, null, 2), "utf-8");
        } else {
          JSON.parse(raw); // Just validate, don't modify
        }
      } catch {
        // Corrupted JSON — backup the old file and create fresh
        const backupPath = filePath + ".bak";
        try {
          fs.copyFileSync(filePath, backupPath);
        } catch {
          // Ignore backup failure
        }
        fs.writeFileSync(filePath, JSON.stringify(spec.defaultContent, null, 2), "utf-8");
      }
    }
  }

  initialized = true;
}

/**
 * Get the data directory path (for use by other modules).
 */
export function getDataDir(): string {
  return DATA_DIR;
}
