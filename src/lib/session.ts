import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Session token and password primitives for `/admin`.
 *
 * Deliberately kept free of `server-only` and of any Next import: `proxy.ts` has to verify a token
 * before a route renders, and the proxy runtime is asked not to lean on shared application state.
 * Everything here is pure — a secret in, a boolean out.
 *
 * There is exactly one operator account, so there is no user table and no id in the token; the
 * signature itself is the credential. Rotating `ADMIN_SESSION_SECRET` invalidates every session.
 *
 * The username is stored in plain text (`ADMIN_USERNAME`) and only the password is hashed. It is a
 * label for the single account, not a second secret, and treating it as one would buy nothing.
 */
export const SESSION_COOKIE = "kmd_admin_session";

/** Seven days, matching how long the cookie is allowed to live. */
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const SCRYPT_KEYLEN = 64;

function b64url(input: Buffer): string {
  return input.toString("base64url");
}

function secret(): string {
  const value = process.env.ADMIN_SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error(
      "ADMIN_SESSION_SECRET is missing or shorter than 32 characters. " +
        "Generate one with: node scripts/admin-password.mjs <password>",
    );
  }
  return value;
}

function sign(payload: string): string {
  return b64url(createHmac("sha256", secret()).update(payload).digest());
}

/** Constant-time compare that also tolerates length differences without throwing. */
function equals(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export type SessionPayload = { iat: number; exp: number };

export function createSessionToken(now = Date.now()): string {
  const payload: SessionPayload = { iat: now, exp: now + SESSION_TTL_MS };
  const encoded = b64url(Buffer.from(JSON.stringify(payload)));
  return `${encoded}.${sign(encoded)}`;
}

/** Returns the payload for a well-formed, correctly signed, unexpired token; otherwise null. */
export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;

  const encoded = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!equals(signature, sign(encoded))) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

/** `scrypt:<saltHex>:<keyHex>` — the value that goes into ADMIN_PASSWORD_HASH. */
export function hashPassword(password: string, salt = randomBytes(16).toString("hex")): string {
  const key = scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex");
  return `scrypt:${salt}:${key}`;
}

function verifyPassword(password: string): boolean {
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!stored) return false;

  const [scheme, salt, key] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !key) return false;

  // Re-derive with the stored salt, then compare the hex digests in constant time.
  return equals(scryptSync(password, salt, SCRYPT_KEYLEN).toString("hex"), key);
}

/**
 * Checks the one account's username and password together.
 *
 * Both halves are always evaluated — no early return on a wrong username — so a caller cannot tell
 * from the response time which of the two was wrong.
 */
export function verifyCredentials(username: string, password: string): boolean {
  const expected = process.env.ADMIN_USERNAME;
  if (!expected) return false;

  const usernameOk = equals(username.trim().toLowerCase(), expected.trim().toLowerCase());
  const passwordOk = verifyPassword(password);
  return usernameOk && passwordOk;
}
