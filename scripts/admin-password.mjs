#!/usr/bin/env node
/**
 * Prints the two env values `/admin` needs. Standalone (no TS, no build step) so it can be run on
 * a server that only has the production bundle:
 *
 *   node scripts/admin-password.mjs "my new password"
 *
 * The hashing must stay in step with `hashPassword` in src/lib/session.ts.
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/admin-password.mjs "<password>"');
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const key = scryptSync(password, salt, 64).toString("hex");

console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${key}`);
console.log(`ADMIN_SESSION_SECRET=${randomBytes(48).toString("base64url")}`);
