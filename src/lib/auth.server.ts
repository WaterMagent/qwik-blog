import type { RequestEventBase } from "@builder.io/qwik-city";
import type { GitHubUser } from "./comments";

const SESSION_COOKIE = "riemuli_session";
const STATE_COOKIE = "riemuli_oauth_state";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;
const STATE_MAX_AGE = 60 * 10;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

type AuthEvent = Pick<RequestEventBase, "cookie" | "env" | "url">;

export interface GitHubOAuthConfig {
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  redirectUri: string;
}

export interface OAuthState {
  state: string;
  redirect: string;
}

export class AuthConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthConfigError";
  }
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlToBytes(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function encodeJsonBase64Url(value: unknown) {
  return bytesToBase64Url(encoder.encode(JSON.stringify(value)));
}

function decodeJsonBase64Url<T>(value: string): T | null {
  try {
    return JSON.parse(decoder.decode(base64UrlToBytes(value))) as T;
  } catch {
    return null;
  }
}

async function importHmacKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

async function signPayload(payload: string, secret: string) {
  const key = await importHmacKey(secret);
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payload),
  );
  return bytesToBase64Url(new Uint8Array(signature));
}

async function verifySignature(
  payload: string,
  signature: string,
  secret: string,
) {
  try {
    const key = await importHmacKey(secret);
    return await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(signature),
      encoder.encode(payload),
    );
  } catch {
    return false;
  }
}

export function resolveOAuthConfig(event: AuthEvent): GitHubOAuthConfig {
  const clientId = event.env.get("GITHUB_CLIENT_ID")?.trim();
  const clientSecret = event.env.get("GITHUB_CLIENT_SECRET")?.trim();
  if (!clientId || !clientSecret) {
    throw new AuthConfigError(
      "尚未配置 GitHub 登录，请在 .env 中设置 GITHUB_CLIENT_ID 与 GITHUB_CLIENT_SECRET",
    );
  }
  const sessionSecret = event.env.get("SESSION_SECRET")?.trim() || clientSecret;
  const redirectUri =
    event.env.get("GITHUB_REDIRECT_URI")?.trim() ||
    new URL("/api/auth/github/callback/", event.url).href;
  return { clientId, clientSecret, sessionSecret, redirectUri };
}

function getSessionSecret(event: AuthEvent) {
  return (
    event.env.get("SESSION_SECRET")?.trim() ||
    event.env.get("GITHUB_CLIENT_SECRET")?.trim() ||
    null
  );
}

function cookieOptions(event: AuthEvent) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: event.url.protocol === "https:",
    path: "/",
  };
}

async function encodeSession(user: GitHubUser, secret: string) {
  const payload = encodeJsonBase64Url({
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  });
  const signature = await signPayload(payload, secret);
  return `${payload}.${signature}`;
}

async function decodeSession(
  token: string,
  secret: string,
): Promise<GitHubUser | null> {
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  if (!(await verifySignature(payload, signature, secret))) return null;

  const data = decodeJsonBase64Url<Partial<GitHubUser> & { exp?: number }>(
    payload,
  );
  if (
    !data ||
    typeof data.id !== "number" ||
    typeof data.login !== "string" ||
    typeof data.avatarUrl !== "string" ||
    typeof data.profileUrl !== "string" ||
    typeof data.exp !== "number" ||
    data.exp <= Math.floor(Date.now() / 1000)
  ) {
    return null;
  }
  return {
    id: data.id,
    login: data.login,
    avatarUrl: data.avatarUrl,
    profileUrl: data.profileUrl,
  };
}

export async function getSession(event: AuthEvent): Promise<GitHubUser | null> {
  const secret = getSessionSecret(event);
  if (!secret) return null;
  const token = event.cookie.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decodeSession(token, secret);
}

export async function setSessionCookie(
  event: AuthEvent,
  user: GitHubUser,
  secret: string,
) {
  event.cookie.set(SESSION_COOKIE, await encodeSession(user, secret), {
    ...cookieOptions(event),
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(event: AuthEvent) {
  event.cookie.delete(SESSION_COOKIE, { path: "/", sameSite: "lax" });
}

export function createOAuthState() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function safeRedirectPath(value: string | null | undefined) {
  if (!value) return "/";
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    /[\r\n\t]/.test(value)
  ) {
    return "/";
  }
  return value;
}

export function writeStateCookie(event: AuthEvent, state: OAuthState) {
  event.cookie.set(STATE_COOKIE, encodeJsonBase64Url(state), {
    ...cookieOptions(event),
    maxAge: STATE_MAX_AGE,
  });
}

export function readStateCookie(event: AuthEvent): OAuthState | null {
  const value = event.cookie.get(STATE_COOKIE)?.value;
  if (!value) return null;
  const parsed = decodeJsonBase64Url<Partial<OAuthState>>(value);
  if (
    !parsed ||
    typeof parsed.state !== "string" ||
    typeof parsed.redirect !== "string"
  ) {
    return null;
  }
  return {
    state: parsed.state,
    redirect: safeRedirectPath(parsed.redirect),
  };
}

export function clearStateCookie(event: AuthEvent) {
  event.cookie.delete(STATE_COOKIE, { path: "/", sameSite: "lax" });
}

export async function exchangeCodeForUser(
  code: string,
  config: GitHubOAuthConfig,
): Promise<GitHubUser> {
  const tokenResponse = await fetch(
    "https://github.com/login/oauth/access_token",
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "riemuli-blog",
      },
      body: new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: config.redirectUri,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!tokenResponse.ok) {
    throw new Error(
      `GitHub 登录换取令牌失败（HTTP ${tokenResponse.status}）`,
    );
  }
  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };
  if (!tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || "GitHub 未返回访问令牌",
    );
  }

  const userResponse = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "riemuli-blog",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (!userResponse.ok) {
    throw new Error(`GitHub 用户信息获取失败（HTTP ${userResponse.status}）`);
  }
  const data = (await userResponse.json()) as {
    id?: number;
    login?: string;
    avatar_url?: string;
  };
  if (
    typeof data.id !== "number" ||
    typeof data.login !== "string" ||
    typeof data.avatar_url !== "string"
  ) {
    throw new Error("GitHub 用户信息不完整");
  }

  let avatarUrl: string;
  try {
    const avatar = new URL(data.avatar_url);
    if (avatar.protocol === "http:") avatar.protocol = "https:";
    avatarUrl = avatar.href;
  } catch {
    throw new Error("GitHub 返回的头像地址无效");
  }

  return {
    id: data.id,
    login: data.login,
    avatarUrl,
    profileUrl: `https://github.com/${encodeURIComponent(data.login)}`,
  };
}
