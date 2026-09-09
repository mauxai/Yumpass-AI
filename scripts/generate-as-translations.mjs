import fs from "fs";
import path from "path";
import { translate } from "@vitalets/google-translate-api";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function flattenObject(obj, prefix = "") {
  let result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "object" && value !== null && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value, fullKey));
    } else {
      result[fullKey] = String(value);
    }
  }
  return result;
}

function unflattenObject(flat) {
  let result = {};
  for (const [key, value] of Object.entries(flat)) {
    const parts = key.split(".");
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]]) current[parts[i]] = {};
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
}

function protectParams(str) {
  return str
    .replace(/\{([a-zA-Z0-9_]+)\}/g, " [[[PARAM_$1]]] ")
    .replace(/@([a-zA-Z0-9_]+)/g, " [[[AT_$1]]] ");
}

function restoreParams(str) {
  return str
    .replace(/\s*\[\[\[\s*PARAM_([a-zA-Z0-9_]+)\s*\]\]\]\s*/gi, "{$1}")
    .replace(/\s*\[\[\[\s*AT_([a-zA-Z0-9_]+)\s*\]\]\]\s*/gi, "@$1")
    // Fallback in case translate altered bracket spacing
    .replace(/\[\s*PARAM_([a-zA-Z0-9_]+)\s*\]/gi, "{$1}")
    .replace(/\[\s*AT_([a-zA-Z0-9_]+)\s*\]/gi, "@$1");
}

function sanitizeAssamese(str) {
  // Ensure Bengali 'র' (U+09B0) is replaced with Assamese 'ৰ' (U+09F0)
  return str.replace(/\u09B0/g, "\u09F0");
}

async function translateBatch(items, retries = 3) {
  const delimiter = "\n<<<XYZ_DELIM_XYZ>>>\n";
  const protectedItems = items.map((t) => protectParams(t));
  const combined = protectedItems.join(delimiter);

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await translate(combined, { from: "en", to: "as" });
      const parts = res.text.split(/<<<XYZ_DELIM_XYZ>>>/).map((s) => s.trim());
      if (parts.length === items.length) {
        return parts.map((p) => sanitizeAssamese(restoreParams(p)));
      } else {
        console.warn(
          `Batch size mismatch: expected ${items.length}, got ${parts.length}. Retranslating individually...`
        );
        // Translate individually if batch split failed
        const individual = [];
        for (const item of items) {
          await sleep(600);
          const single = await translate(protectParams(item), {
            from: "en",
            to: "as",
          });
          individual.push(sanitizeAssamese(restoreParams(single.text)));
        }
        return individual;
      }
    } catch (err) {
      if (attempt === retries) throw err;
      const delay = 2000 * Math.pow(2, attempt);
      console.warn(`Translation retry in ${delay}ms: ${err.message}`);
      await sleep(delay);
    }
  }
}

async function translateFile(sourcePath, targetPath, isNested = true) {
  console.log(`\nTranslating ${sourcePath} -> ${targetPath}...`);
  const raw = JSON.parse(fs.readFileSync(sourcePath, "utf-8"));
  const flat = isNested ? flattenObject(raw) : raw;
  const entries = Object.entries(flat);

  const translatedFlat = {};
  const BATCH_SIZE = 25;

  for (let i = 0; i < entries.length; i += BATCH_SIZE) {
    const chunk = entries.slice(i, i + BATCH_SIZE);
    const keys = chunk.map(([k]) => k);
    const values = chunk.map(([, v]) => v);

    process.stdout.write(
      `Processing keys ${i + 1} to ${Math.min(i + BATCH_SIZE, entries.length)} of ${entries.length}...\r`
    );

    const translatedValues = await translateBatch(values);
    for (let j = 0; j < keys.length; j++) {
      translatedFlat[keys[j]] = translatedValues[j] || values[j];
    }
    await sleep(800); // Friendly rate limit
  }

  const finalObj = isNested ? unflattenObject(translatedFlat) : translatedFlat;
  fs.writeFileSync(targetPath, JSON.stringify(finalObj, null, 2), "utf-8");
  console.log(`\n✓ Successfully saved ${targetPath}`);
}

async function run() {
  const root = process.cwd();

  // 1. Web / Admin messages/as.json
  const webEn = path.join(root, "messages", "en.json");
  const webAs = path.join(root, "messages", "as.json");
  await translateFile(webEn, webAs, true);

  // 2. Mobile app assets/language/as.json
  const mobileEn = path.join(root, "..", "User app", "assets", "language", "en.json");
  const mobileAs = path.join(root, "..", "User app", "assets", "language", "as.json");
  await translateFile(mobileEn, mobileAs, false);

  console.log("\nAll Assamese translations generated successfully!");
}

run().catch((err) => {
  console.error("Translation failed:", err);
  process.exit(1);
});
