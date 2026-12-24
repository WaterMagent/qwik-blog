import type { RequestHandler } from "@builder.io/qwik-city";
import { clearSessionCookie } from "~/lib/auth.server";

export const onPost: RequestHandler = (event) => {
  clearSessionCookie(event);
  event.cacheControl({
    public: false,
    maxAge: 0,
    staleWhileRevalidate: 0,
  });
  event.json(200, { ok: true });
};
