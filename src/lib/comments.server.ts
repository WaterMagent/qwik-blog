import { getStore, type Store } from "@netlify/blobs";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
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

interface RuntimeEnv {
  get(key: string): string | undefined;
}

interface NodeFsPromises {
  readFile(path: string, encoding: "utf8"): Promise<string>;
  writeFile(path: string, data: string, encoding: "utf8"): Promise<void>;
  mkdir(path: string, options: { recursive: boolean }): Promise<unknown>;
  rename(oldPath: string, newPath: string): Promise<void>;
}

interface NodePath {
  resolve(...paths: string[]): string;
  dirname(path: string): string;
}

interface NodeModules {
  fs: NodeFsPromises;
  path: NodePath;
}

const DEFAULT_DATA_FILE = "data/comments.json";
const BLOB_STORE_NAME = "riemuli-comments";
const BLOB_KEY = "comments";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface NeonCommentRow {
  id: string;
  target_type: CommentTargetType;
  target_id: string;
  parent_id: string | null;
  author_github_id: string | number;
  author_login: string;
  author_avatar_url: string;
  author_profile_url: string;
  body: string;
  created_at: string | Date;
}

interface NeonClient {
  sql: NeonQueryFunction<false, false>;
  ready?: Promise<void>;
}

const neonClients = new Map<string, NeonClient>();

function getDatabaseUrl(env: RuntimeEnv) {
  return (
    env.get("DATABASE_URL")?.trim() ||
    env.get("NEON_DATABASE_URL")?.trim() ||
    env.get("NETLIFY_DATABASE_URL")?.trim() ||
    ""
  );
}

function getNeonClient(url: string) {
  let client = neonClients.get(url);
  if (!client) {
    client = { sql: neon(url) };
    neonClients.set(url, client);
  }
  return client;
}

async function ensureNeonSchema(client: NeonClient) {
  if (!client.ready) {
    client.ready = (async () => {
      await client.sql.query(
        `CREATE TABLE IF NOT EXISTS comments (
          id uuid PRIMARY KEY,
          target_type text NOT NULL,
          target_id text NOT NULL,
          parent_id uuid REFERENCES comments(id) ON DELETE CASCADE,
          author_github_id bigint NOT NULL,
          author_login text NOT NULL,
          author_avatar_url text NOT NULL,
          author_profile_url text NOT NULL,
          body text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )`,
      );
      await client.sql.query(
        `CREATE INDEX IF NOT EXISTS comments_target_idx
         ON comments (target_type, target_id, created_at)`,
      );
    })().catch((error) => {
      client.ready = undefined;
      throw error;
    });
  }
  await client.ready;
}

function mapNeonRow(row: NeonCommentRow): CommentEntry {
  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : new Date(row.created_at).toISOString();
  return {
    id: row.id,
    targetType: row.target_type,
    targetId: row.target_id,
    parentId: row.parent_id ?? null,
    author: {
      githubId: Number(row.author_github_id),
      login: row.author_login,
      avatarUrl: row.author_avatar_url,
      profileUrl: row.author_profile_url,
    },
    body: row.body,
    createdAt,
  };
}

async function listNeonComments(
  client: NeonClient,
  targetType: CommentTargetType,
  targetId: string,
) {
  await ensureNeonSchema(client);
  const rows = (await client.sql.query(
    `SELECT id, target_type, target_id, parent_id, author_github_id,
            author_login, author_avatar_url, author_profile_url, body, created_at
     FROM comments
     WHERE target_type = $1 AND target_id = $2
     ORDER BY created_at ASC, id ASC`,
    [targetType, targetId],
  )) as NeonCommentRow[];
  return rows.map(mapNeonRow);
}

async function createNeonComment(
  client: NeonClient,
  input: CreateCommentInput,
  user: GitHubUser,
  targetId: string,
  body: string,
) {
  await ensureNeonSchema(client);
  const parentId = input.parentId?.trim() || null;
  let resolvedParentId: string | null = null;

  if (parentId) {
    if (!UUID_PATTERN.test(parentId)) {
      throw new CommentError(400, "要回复的留言不存在");
    }
    const chain = (await client.sql.query(
      `WITH RECURSIVE chain AS (
         SELECT id, parent_id, target_type, target_id, 1 AS depth
         FROM comments
         WHERE id = $1
         UNION ALL
         SELECT c.id, c.parent_id, c.target_type, c.target_id, chain.depth + 1
         FROM comments c
         JOIN chain ON c.id = chain.parent_id
       )
       SELECT id, target_type, target_id, depth
       FROM chain
       ORDER BY depth ASC`,
      [parentId],
    )) as Array<{
      id: string;
      target_type: string;
      target_id: string;
      depth: number;
    }>;
    const parent = chain[0];
    if (
      !parent ||
      parent.target_type !== input.targetType ||
      parent.target_id !== targetId
    ) {
      throw new CommentError(400, "要回复的留言不存在");
    }
    const depth = Number(chain[chain.length - 1].depth);
    if (depth >= MAX_REPLY_DEPTH) {
      throw new CommentError(400, "回复层级过深，请回复更靠前的留言");
    }
    resolvedParentId = parent.id;
  }

  const id = crypto.randomUUID();
  const rows = (await client.sql.query(
    `INSERT INTO comments (
       id, target_type, target_id, parent_id, author_github_id,
       author_login, author_avatar_url, author_profile_url, body
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, target_type, target_id, parent_id, author_github_id,
               author_login, author_avatar_url, author_profile_url, body, created_at`,
    [
      id,
      input.targetType,
      targetId,
      resolvedParentId,
      user.id,
      user.login,
      user.avatarUrl,
      user.profileUrl,
      body,
    ],
  )) as NeonCommentRow[];
  return mapNeonRow(rows[0]);
}

const shared = globalThis as typeof globalThis & {
  __riemuliCommentsQueue?: Promise<void>;
};

let nodeModulesPromise: Promise<NodeModules> | undefined;

function loadNodeModules() {
  if (!nodeModulesPromise) {
    nodeModulesPromise = (async () => {
      const fsSpecifier = "node:fs/promises";
      const pathSpecifier = "node:path";
      const [fs, path] = await Promise.all([
        import(/* @vite-ignore */ fsSpecifier),
        import(/* @vite-ignore */ pathSpecifier),
      ]);
      return { fs: fs as NodeFsPromises, path: path as NodePath };
    })().catch((error) => {
      nodeModulesPromise = undefined;
      throw error;
    });
  }
  return nodeModulesPromise;
}

function withFileLock<T>(task: () => Promise<T>): Promise<T> {
  const previous = shared.__riemuliCommentsQueue ?? Promise.resolve();
  const current = previous.then(task, task);
  shared.__riemuliCommentsQueue = current.then(
    () => undefined,
    () => undefined,
  );
  return current;
}

function useNetlifyBlobs(env: RuntimeEnv) {
  const runtime = globalThis as { Deno?: unknown; Netlify?: unknown };
  return (
    Boolean(env.get("NETLIFY_BLOBS_CONTEXT")) ||
    env.get("NETLIFY") === "true" ||
    typeof runtime.Deno !== "undefined" ||
    Boolean(runtime.Netlify)
  );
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

function buildEntry(
  entries: CommentEntry[],
  input: CreateCommentInput,
  user: GitHubUser,
  targetId: string,
  body: string,
): CommentEntry {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const parentId = input.parentId?.trim() || null;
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

  return {
    id: crypto.randomUUID(),
    targetType: input.targetType,
    targetId,
    parentId: parent?.id ?? null,
    author: toAuthor(user),
    body,
    createdAt: new Date().toISOString(),
  };
}

async function readFileEntries(
  modules: NodeModules,
  file: string,
): Promise<CommentEntry[]> {
  try {
    const raw = await modules.fs.readFile(file, "utf8");
    if (!raw.trim()) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("评论数据文件格式无效");
    }
    return parsed.filter(isCommentEntry);
  } catch (error) {
    if ((error as { code?: string }).code === "ENOENT") return [];
    throw error;
  }
}

async function writeFileEntries(
  modules: NodeModules,
  file: string,
  entries: CommentEntry[],
) {
  await modules.fs.mkdir(modules.path.dirname(file), { recursive: true });
  const temp = `${file}.${Date.now()}.${crypto.randomUUID()}.tmp`;
  await modules.fs.writeFile(
    temp,
    `${JSON.stringify(entries, null, 2)}\n`,
    "utf8",
  );
  await modules.fs.rename(temp, file);
}

async function getFileContext(env: RuntimeEnv) {
  const modules = await loadNodeModules();
  const file = modules.path.resolve(
    env.get("COMMENTS_DATA_FILE") || DEFAULT_DATA_FILE,
  );
  return { modules, file };
}

async function listBlobEntries(
  store: Store,
): Promise<{ entries: CommentEntry[]; etag?: string; exists: boolean }> {
  const result = await store.getWithMetadata(BLOB_KEY, {
    type: "json",
    consistency: "strong",
  });
  if (!result) return { entries: [], exists: false };
  const data: unknown = result.data;
  return {
    entries: Array.isArray(data) ? data.filter(isCommentEntry) : [],
    etag: result.etag,
    exists: true,
  };
}

async function updateBlobEntries<T>(
  store: Store,
  mutate: (entries: CommentEntry[]) => { entries: CommentEntry[]; result: T },
): Promise<T> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await listBlobEntries(store);
    const { entries, result } = mutate(current.entries);
    const options = current.exists
      ? current.etag
        ? { onlyIfMatch: current.etag }
        : {}
      : { onlyIfNew: true };
    const write = await store.setJSON(BLOB_KEY, entries, options);
    if (write.modified) return result;
  }
  throw new CommentError(503, "留言正忙，请稍后再试");
}

export async function listComments(
  targetType: CommentTargetType,
  rawTargetId: string | null,
  env: RuntimeEnv,
): Promise<CommentEntry[]> {
  const targetId = resolveTargetId(targetType, rawTargetId);
  const databaseUrl = getDatabaseUrl(env);
  if (databaseUrl) {
    const client = getNeonClient(databaseUrl);
    return listNeonComments(client, targetType, targetId);
  }

  const matches = (entry: CommentEntry) =>
    entry.targetType === targetType && entry.targetId === targetId;

  if (useNetlifyBlobs(env)) {
    const store = getStore({
      name: BLOB_STORE_NAME,
      consistency: "strong",
    });
    const { entries } = await listBlobEntries(store);
    return entries.filter(matches);
  }

  const { modules, file } = await getFileContext(env);
  return withFileLock(async () => {
    const entries = await readFileEntries(modules, file);
    return entries.filter(matches);
  });
}

export async function createComment(
  input: CreateCommentInput,
  user: GitHubUser,
  env: RuntimeEnv,
): Promise<CommentEntry> {
  const body = sanitizeBody(input.body);
  const targetId = resolveTargetId(input.targetType, input.targetId);
  const databaseUrl = getDatabaseUrl(env);
  if (databaseUrl) {
    const client = getNeonClient(databaseUrl);
    return createNeonComment(client, input, user, targetId, body);
  }

  if (useNetlifyBlobs(env)) {
    const store = getStore({
      name: BLOB_STORE_NAME,
      consistency: "strong",
    });
    return updateBlobEntries(store, (entries) => {
      const entry = buildEntry(entries, input, user, targetId, body);
      return { entries: [...entries, entry], result: entry };
    });
  }

  const { modules, file } = await getFileContext(env);
  return withFileLock(async () => {
    const entries = await readFileEntries(modules, file);
    const entry = buildEntry(entries, input, user, targetId, body);
    entries.push(entry);
    await writeFileEntries(modules, file, entries);
    return entry;
  });
}
