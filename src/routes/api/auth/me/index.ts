import type { RequestHandler } from "@builder.io/qwik-city";
import { getSession } from "~/lib/auth.server";

export const onGet: RequestHandler = async (event) => {
  event.cacheControl({
    public: false,
    maxAge: 0,
    staleWhileRevalidate: 0,
  });
  event.json(200, { user: await getSession(event) });
};
