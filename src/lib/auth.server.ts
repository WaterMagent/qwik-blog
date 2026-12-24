import { Buffer } from "node:buffer";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { RequestEventBase } from "@builder.io/qwik-city";
import type { GitHubUser } from "./comments";

const SESSION_COOKIE = "riemuli_session";
const STATE_COOKIE = "riemuli_oauth_state";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;
const STATE_MAX_AGE = 60 * 10;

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

export function resolveOAuthConfig(event: AuthEvent): GitHubOAuthConfig {
  const clientId = event.env.get("GITHUB_CLIENT_ID")?.trim();
  const clientSecret = event.env.get("GITHUB_CLIENT_SECRET")?.trim();
  if (!clientId || !clientSecret) {
    throw new AuthConfigError(
      "尚未配置 GitHub 登录，请在 .env 中设置 GITHUB_CLIENT_ID 与 GITHUB_CLIENT_SECRET",
    );
  }
  const sessionSecret =
    event.env.get("SESSION_SECRET")?.trim() || clientSecret;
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

function signPayload(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function encodeSession(user: GitHubUser, secret: string) {
  const payload = Buffer.from(
    JSON.stringify({
      ...user,
      exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
    }),
    "utf8",
  ).toString("base64url");
  return `${payload}.${signPayload(payload, secret)}`;
}

function decodeSession(token: string, secret: string): GitHubUser | null {
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;
  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const expected = signPayload(payload, secret);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return null;
  }
  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Partial<GitHubUser> & { exp?: number };
    if (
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
  } catch {
    return null;
  }
}

export function getSession(event: AuthEvent): GitHubUser | null {
  const secret = getSessionSecret(event);
  if (!secret) return null;
  const token = event.cookie.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return decodeSession(token, secret);
}

export function setSessionCookie(
  event: AuthEvent,
  user: GitHubUser,
  secret: string,
) {
  event.cookie.set(SESSION_COOKIE, encodeSession(user, secret), {
    ...cookieOptions(event),
    maxAge: SESSION_MAX_AGE,
  });
}

export function clearSessionCookie(event: AuthEvent) {
  event.cookie.delete(SESSION_COOKIE, { path: "/", sameSite: "lax" });
}

export function createOAuthState() {
  return randomBytes(24).toString("hex");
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
  const value = Buffer.from(JSON.stringify(state), "utf8").toString(
    "base64url",
  );
  event.cookie.set(STATE_COOKIE, value, {
    ...cookieOptions(event),
    maxAge: STATE_MAX_AGE,
  });
}

export function readStateCookie(event: AuthEvent): OAuthState | null {
  const value = event.cookie.get(STATE_COOKIE)?.value;
  if (!value) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as Partial<OAuthState>;
    if (
      typeof parsed.state !== "string" ||
      typeof parsed.redirect !== "string"
    ) {
      return null;
    }
    return {
      state: parsed.state,
      redirect: safeRedirectPath(parsed.redirect),
    };
  } catch {
    return null;
  }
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
