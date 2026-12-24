import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import {
  MAX_COMMENT_LENGTH,
  MAX_REPLY_DEPTH,
  normalizeTargetId,
  type CommentAuthor,
  type CommentEntry,
  type CommentTargetType,
  type GitHubUser,
} from "./comments";
import { getPost } from "./posts";

export class CommentError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "CommentError";
  }
}

interface CreateCommentInput {
  targetType: CommentTargetType;
  targetId: string | null;
  parentId: string | null;
  body: string;
}

const DEFAULT_DATA_FILE = "data/comments.json";

function dataFile() {
  return resolve(process.env.COMMENTS_DATA_FILE || DEFAULT_DATA_FILE);
}

const shared = globalThis as typeof globalThis & {
  __riemuliCommentsQueue?: Promise<void>;
};

function withCommentsLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = shared.__riemuliCommentsQueue ?? Promise.resolve();
  const current = previous.then(task, task);
  shared.__riemuliCommentsQueue = current.then(
    () => undefined,
    () => undefined,
  );
  return current;
}

function isCommentEntry(value: unknown): value is CommentEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  if (!entry.author || typeof entry.author !== "object") return false;
  const author = entry.author as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    (entry.targetType === "post" || entry.targetType === "guestbook") &&
    typeof entry.targetId === "string" &&
    (entry.parentId === null || typeof entry.parentId === "string") &&
    typeof entry.body === "string" &&
    typeof entry.createdAt === "string" &&
    typeof author.githubId === "number" &&
    typeof author.login === "string" &&
    typeof author.avatarUrl === "string" &&
    typeof author.profileUrl === "string"
  );
}

async function readEntries(): Promise<CommentEntry[]> {
  try {
    const raw = await readFile(dataFile(), "utf8");
    if (!raw.trim()) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("评论数据文件格式无效");
    }
    return parsed.filter(isCommentEntry);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeEntries(entries: CommentEntry[]) {
  const file = dataFile();
  await mkdir(dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temp, `${JSON.stringify(entries, null, 2)}\n`, "utf8");
  await rename(temp, file);
}

function resolveTargetId(
  targetType: CommentTargetType,
  rawTargetId: string | null,
) {
  const targetId = normalizeTargetId(targetType, rawTargetId);
  if (targetType === "post") {
    if (!targetId || !getPost(targetId)) {
      throw new CommentError(404, "没有找到对应的文章");
    }
  }
  return targetId;
}

export async function listComments(
  targetType: CommentTargetType,
  rawTargetId: string | null,
): Promise<CommentEntry[]> {
  const targetId = resolveTargetId(targetType, rawTargetId);
  return withCommentsLock(async () => {
    const entries = await readEntries();
    return entries.filter(
      (entry) =>
        entry.targetType === targetType && entry.targetId === targetId,
    );
  });
}

function sanitizeBody(raw: string) {
  const body = raw.replace(/\u0000/g, "").trim();
  if (!body) {
    throw new CommentError(400, "留言内容不能为空");
  }
  if (body.length > MAX_COMMENT_LENGTH) {
    throw new CommentError(400, `留言内容不能超过 ${MAX_COMMENT_LENGTH} 个字`);
  }
  return body;
}

function toAuthor(user: GitHubUser): CommentAuthor {
  return {
    githubId: user.id,
    login: user.login,
    avatarUrl: user.avatarUrl,
    profileUrl: user.profileUrl,
  };
}

export async function createComment(
  input: CreateCommentInput,
  user: GitHubUser,
): Promise<CommentEntry> {
  const body = sanitizeBody(input.body);
  const targetId = resolveTargetId(input.targetType, input.targetId);
  const parentId = input.parentId?.trim() || null;

  return withCommentsLock(async () => {
    const entries = await readEntries();
    const byId = new Map(entries.map((entry) => [entry.id, entry]));

    let parent: CommentEntry | undefined;
    if (parentId) {
      parent = byId.get(parentId);
      if (
        !parent ||
        parent.targetType !== input.targetType ||
        parent.targetId !== targetId
      ) {
        throw new CommentError(400, "要回复的留言不存在");
      }
      let depth = 0;
      let cursor: CommentEntry | undefined = parent;
      while (cursor) {
        depth += 1;
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
        if (depth >= MAX_REPLY_DEPTH) {
          throw new CommentError(400, "回复层级过深，请回复更靠前的留言");
        }
      }
    }

    const entry: CommentEntry = {
      id: randomUUID(),
      targetType: input.targetType,
      targetId,
      parentId: parent?.id ?? null,
      author: toAuthor(user),
      body,
      createdAt: new Date().toISOString(),
    };
    entries.push(entry);
    await writeEntries(entries);
    return entry;
  });
}
