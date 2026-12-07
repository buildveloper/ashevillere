/**
 * Set or reset the admin password.
 *
 * The only way a password gets into the database. There is deliberately no web
 * endpoint for this: a set-password route would be an attack surface for the
 * single credential that guards every lead and every export.
 *
 * Usage:
 *   pnpm admin:set-password
 *
 * The password is read from stdin, never from argv — an argument would land in
 * shell history and in process listings. Input is not echoed back.
 *
 * The email comes from ADMIN_EMAILS, because the allowlist is what actually
 * authorizes access. This script creates the user row if absent (Admins are
 * config, not data, so the row may not exist yet).
 */

import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { randomUUID } from "node:crypto";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;
const MIN_LENGTH = 12;
const MAX_BYTES = 72;

function loadEnvLocal() {
  const out = {};
  try {
    const text = readFileSync(".env.local", "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/);
      if (m && !out[m[1]]) out[m[1]] = m[2];
    }
  } catch {
    // Fall through to the process environment.
  }
  return out;
}

/**
 * Read one line from stdin without echoing keystrokes.
 *
 * Two paths, because they behave differently:
 *
 *   - TTY: raw mode, build the string by hand. Reaching into readline internals
 *     to suppress echo is version-fragile, so this does it explicitly.
 *   - Piped: read the WHOLE of stdin once and split on newlines. Reading line by
 *     line with readline consumes and discards the buffer, so the second prompt
 *     would receive nothing.
 */
async function readLines(questions) {
  const stdin = process.stdin;

  if (!stdin.isTTY) {
    const chunks = [];
    for await (const chunk of stdin) chunks.push(chunk);
    const text = Buffer.concat(chunks).toString("utf8");
    const lines = text.split(/\r?\n/);
    return questions.map((q, i) => {
      process.stdout.write(`${q}\n`);
      return lines[i] ?? "";
    });
  }

  const answers = [];
  for (const question of questions) {
    answers.push(await promptHiddenTty(question));
  }
  return answers;
}

/** Raw-mode hidden input for a real terminal. */
function promptHiddenTty(question) {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;

    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let value = "";

    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\u0003") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          reject(new Error("Cancelled."));
          return;
        }
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u007f" || ch === "\b") {
          value = value.slice(0, -1);
          continue;
        }
        value += ch;
      }
    };

    stdin.on("data", onData);
  });
}

const env = loadEnvLocal();
const adminRaw =
  process.env.ADMIN_EMAILS ??
  env.ADMIN_EMAILS ??
  "buildveloper@gmail.com";
const email = adminRaw.split(",")[0].trim().toLowerCase();

if (!email) {
  console.error("No ADMIN_EMAILS entry found.");
  process.exit(1);
}

console.log(`Setting the password for ${email}`);
console.log(`Minimum ${MIN_LENGTH} characters. Input is hidden.\n`);

const [password, confirm] = await readLines(["Password: ", "Confirm:  "]);

if (password !== confirm) {
  console.error("\nThose do not match. Nothing was changed.");
  process.exit(1);
}
if (password.length < MIN_LENGTH) {
  console.error(`\nToo short — use at least ${MIN_LENGTH} characters.`);
  process.exit(1);
}
if (Buffer.byteLength(password, "utf8") > MAX_BYTES) {
  console.error(`\nToo long — bcrypt truncates past ${MAX_BYTES} bytes.`);
  process.exit(1);
}

const url = process.env.TURSO_DATABASE_URL ?? env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN ?? env.TURSO_AUTH_TOKEN;
const db = createClient(
  url ? { url, authToken } : { url: "file:./scripts/db/local.db" }
);

const hash = await bcrypt.hash(password, BCRYPT_COST);

// Ensure the row exists, then set the hash and clear any lockout.
const existing = await db.execute({
  sql: "SELECT id FROM user WHERE email = ? LIMIT 1",
  args: [email],
});

if (existing.rows.length === 0) {
  // Note the mixed casing: `emailVerified` is the original Auth.js adapter
  // column and was never snake_cased; the three columns added in migration 0004
  // are. Matching the existing table exactly is required here.
  await db.execute({
    sql: `INSERT INTO user (id, email, emailVerified, password_hash, failed_attempts, locked_until)
          VALUES (?, ?, NULL, ?, 0, NULL)`,
    args: [randomUUID(), email, hash],
  });
  console.log("\nCreated the account and set the password.");
} else {
  await db.execute({
    sql: `UPDATE user
          SET password_hash = ?, failed_attempts = 0, locked_until = NULL
          WHERE email = ?`,
    args: [hash, email],
  });
  console.log("\nPassword updated and any lockout cleared.");
}

console.log(`Target database: ${url ? "Turso" : "local file"}`);
console.log("Sign in at /login");
