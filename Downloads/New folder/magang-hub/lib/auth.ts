import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

const scryptAsync = promisify(scrypt);
export const SESSION_COOKIE = "maganghub_admin";
const ISSUER = "maganghub";
const AUDIENCE = "maganghub-admin";

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET harus minimal 32 karakter");
  }
  return new TextEncoder().encode(secret);
}

export async function verifyCredentials(username: string, password: string) {
  const admin = process.env.ADMIN_USERNAME;
  const stored = process.env.ADMIN_PASSWORD_HASH;
  if (!admin || !stored || !/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(stored)) {
    throw new Error("Konfigurasi admin belum lengkap");
  }
  if (username.length > 128 || password.length > 256) return false;
  const [salt, hash] = stored.split(":");
  const expected = Buffer.from(hash, "hex");
  const actual = (await scryptAsync(password, salt, 64)) as Buffer;
  return timingSafeEqual(expected, actual) && username === admin;
}

export async function createSession(rememberMe: boolean) {
  const seconds = rememberMe ? 7 * 24 * 60 * 60 : 8 * 60 * 60;
  const token = await new SignJWT({ role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("admin")
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + seconds)
    .sign(getSecret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: seconds } : {}),
  });
}

export async function isAdmin() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    return payload.sub === "admin" && payload.role === "ADMIN";
  } catch {
    return false;
  }
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
}

// Cookie same-site + cek origin untuk request perubahan data.
export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (!origin) return true;
  try {
    const source = new URL(origin);
    if (source.protocol !== "http:" && source.protocol !== "https:") return false;
    const target = new URL(request.url);
    if (source.origin === target.origin) return true;

    // The framework may construct request.url with an internal hostname (e.g. localhost).
    // Compare the actual HTTP Host, using the protocol supplied by the deployment proxy.
    const host = request.headers.get("host");
    if (!host) return false;
    const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwarded === "http" || forwarded === "https" ? `${forwarded}:` : target.protocol;
    return source.origin === new URL(`${protocol}//${host}`).origin;
  } catch {
    return false;
  }
}
