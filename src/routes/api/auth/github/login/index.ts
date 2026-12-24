import type { RequestHandler } from "@builder.io/qwik-city";
import {
  AuthConfigError,
  createOAuthState,
  resolveOAuthConfig,
  safeRedirectPath,
  writeStateCookie,
} from "~/lib/auth.server";

export const onGet: RequestHandler = (event) => {
  let config;
  try {
    config = resolveOAuthConfig(event);
  } catch (error) {
    event.text(
      500,
      error instanceof AuthConfigError ? error.message : "GitHub 登录尚未配置",
    );
    return;
  }

  const state = createOAuthState();
  const redirectPath = safeRedirectPath(event.query.get("redirect"));
  writeStateCookie(event, { state, redirect: redirectPath });

  const authorizeUrl = new URL("https://github.com/login/oauth/authorize");
  authorizeUrl.searchParams.set("client_id", config.clientId);
  authorizeUrl.searchParams.set("redirect_uri", config.redirectUri);
  authorizeUrl.searchParams.set("scope", "read:user");
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("allow_signup", "true");
  throw event.redirect(302, authorizeUrl.href);
};
