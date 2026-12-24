import type { RequestHandler } from "@builder.io/qwik-city";
import {
  AuthConfigError,
  clearStateCookie,
  exchangeCodeForUser,
  readStateCookie,
  resolveOAuthConfig,
  safeRedirectPath,
  setSessionCookie,
} from "~/lib/auth.server";

export const onGet: RequestHandler = async (event) => {
  const code = event.query.get("code");
  const state = event.query.get("state");
  const savedState = readStateCookie(event);
  clearStateCookie(event);

  const oauthError = event.query.get("error");
  if (oauthError) {
    event.text(
      400,
      `GitHub 取消了授权：${event.query.get("error_description") || oauthError}`,
    );
    return;
  }
  if (!code || !state || !savedState || savedState.state !== state) {
    event.text(400, "GitHub 登录状态无效或已过期，请返回页面重新登录");
    return;
  }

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

  let user;
  try {
    user = await exchangeCodeForUser(code, config);
  } catch (error) {
    event.text(
      502,
      error instanceof Error ? error.message : "GitHub 登录失败，请稍后再试",
    );
    return;
  }

  await setSessionCookie(event, user, config.sessionSecret);
  throw event.redirect(302, safeRedirectPath(savedState.redirect));
};
