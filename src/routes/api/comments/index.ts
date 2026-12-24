import type { RequestHandler } from "@builder.io/qwik-city";
import { getSession } from "~/lib/auth.server";
import { buildCommentTree, isCommentTargetType } from "~/lib/comments";
import {
  CommentError,
  createComment,
  listComments,
} from "~/lib/comments.server";

export const onGet: RequestHandler = async (event) => {
  const targetType = event.query.get("targetType");
  if (!isCommentTargetType(targetType)) {
    event.json(400, { error: "无效的留言目标类型" });
    return;
  }
  try {
    const entries = await listComments(
      targetType,
      event.query.get("targetId"),
      event.env,
    );
    event.cacheControl({
      public: false,
      maxAge: 0,
      staleWhileRevalidate: 0,
    });
    event.json(200, { comments: buildCommentTree(entries) });
  } catch (error) {
    if (error instanceof CommentError) {
      event.json(error.status, { error: error.message });
      return;
    }
    event.json(500, { error: "读取留言失败，请稍后再试" });
  }
};

export const onPost: RequestHandler = async (event) => {
  const origin = event.request.headers.get("origin");
  if (origin && origin !== event.url.origin) {
    event.json(403, { error: "请求来源无效" });
    return;
  }
  const contentType = event.request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    event.json(415, { error: "请使用 JSON 格式提交留言" });
    return;
  }

  const user = await getSession(event);
  if (!user) {
    event.json(401, { error: "请先使用 GitHub 登录" });
    return;
  }

  let payload: unknown;
  try {
    payload = await event.parseBody();
  } catch {
    event.json(400, { error: "请求内容无效" });
    return;
  }
  if (!payload || typeof payload !== "object") {
    event.json(400, { error: "请求内容无效" });
    return;
  }
  const record = payload as Record<string, unknown>;
  if (!isCommentTargetType(record.targetType)) {
    event.json(400, { error: "无效的留言目标类型" });
    return;
  }
  const body = typeof record.body === "string" ? record.body : "";
  const targetId = typeof record.targetId === "string" ? record.targetId : null;
  const parentId = typeof record.parentId === "string" ? record.parentId : null;

  try {
    const comment = await createComment(
      {
        targetType: record.targetType,
        targetId,
        parentId,
        body,
      },
      user,
      event.env,
    );
    event.json(201, { comment });
  } catch (error) {
    if (error instanceof CommentError) {
      event.json(error.status, { error: error.message });
      return;
    }
    event.json(500, { error: "发布留言失败，请稍后再试" });
  }
};
