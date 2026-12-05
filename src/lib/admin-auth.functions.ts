import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Admin sign-in (server side only).
 *
 * The username/password are checked on the server and are never shipped to the
 * browser. A successful login sets a signed, HttpOnly, SameSite=Strict cookie.
 * ADMIN_USERNAME and ADMIN_PASSWORD must be configured in the server
 * environment. ADMIN_SESSION_SECRET can optionally override the session key.
 */
const COOKIE = "inba_admin";
const SESSION_MS = 8 * 60 * 60 * 1000; // 8 hours

function credentials() {
  const user = process.env["ADMIN_USERNAME"]?.trim();
  const pass = process.env["ADMIN_PASSWORD"];
  if (!user || !pass) {
    throw new Error(
      "Admin authentication is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD.",
    );
  }
  return {
    user,
    pass,
  };
}

async function hmac(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function sessionSecret(): string {
  return process.env["ADMIN_SESSION_SECRET"] ?? `inba-admin::${credentials().pass}`;
}

async function sameSecret(input: string, expected: string): Promise<boolean> {
  // Hash both sides first so comparison time does not depend on the input length.
  const [a, b] = await Promise.all([hmac("cmp", input), hmac("cmp", expected)]);
  return safeEqual(a, b);
}

async function makeToken(): Promise<string> {
  const expires = String(Date.now() + SESSION_MS);
  return `${expires}.${await hmac(sessionSecret(), expires)}`;
}

async function tokenIsValid(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig) return false;
  if (!(Number(expires) > Date.now())) return false;
  return safeEqual(sig, await hmac(sessionSecret(), expires));
}

export const adminLogin = createServerFn({ method: "POST" })
  .validator((d) =>
    z
      .object({ username: z.string().min(1).max(100), password: z.string().min(1).max(200) })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const { setCookie } = await import("@tanstack/react-start/server");
    const { user, pass } = credentials();
    const okUser = await sameSecret(data.username.trim(), user);
    const okPass = await sameSecret(data.password, pass);
    if (!(okUser && okPass)) {
      await new Promise((r) => setTimeout(r, 800)); // slow down guessing
      return { ok: false as const };
    }
    setCookie(COOKIE, await makeToken(), {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env["NODE_ENV"] === "production",
      path: "/",
      maxAge: SESSION_MS / 1000,
    });
    return { ok: true as const };
  });

export const adminSession = createServerFn({ method: "GET" }).handler(async () => {
  const { getCookie } = await import("@tanstack/react-start/server");
  return { authenticated: await tokenIsValid(getCookie(COOKIE)) };
});

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { deleteCookie } = await import("@tanstack/react-start/server");
  deleteCookie(COOKIE, { path: "/" });
  return { ok: true as const };
});

/* ------------------------------------------------------------------ */
/* Optional: sign the admin in to Firebase with an `admin` claim so     */
/* Firestore/Storage rules can restrict writes and private data to them. */
/* Needs FIREBASE_SERVICE_ACCOUNT_JSON (the service-account key JSON).   */
/* ------------------------------------------------------------------ */
const b64url = (input: string | ArrayBuffer): string => {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

async function signFirebaseCustomToken(): Promise<string | null> {
  const raw = process.env["FIREBASE_SERVICE_ACCOUNT_JSON"];
  if (!raw) return null;
  const sa = JSON.parse(raw) as { client_email: string; private_key: string };
  const der = Uint8Array.from(
    atob(sa.private_key.replace(/-----[A-Z ]+-----/g, "").replace(/\s+/g, "")),
    (c) => c.charCodeAt(0),
  );
  const key = await crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const now = Math.floor(Date.now() / 1000);
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = b64url(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      iat: now,
      exp: now + 3600,
      uid: "inba-admin",
      claims: { admin: true },
    }),
  );
  const sig = await crypto.subtle.sign(
    { name: "RSASSA-PKCS1-v1_5" },
    key,
    new TextEncoder().encode(`${head}.${body}`),
  );
  return `${head}.${body}.${b64url(sig)}`;
}

export const adminFirebaseToken = createServerFn({ method: "GET" }).handler(async () => {
  const { getCookie } = await import("@tanstack/react-start/server");
  if (!(await tokenIsValid(getCookie(COOKIE)))) return { token: null as string | null };
  try {
    return { token: await signFirebaseCustomToken() };
  } catch (e) {
    console.error("Could not create Firebase admin token", e);
    return { token: null as string | null };
  }
});
