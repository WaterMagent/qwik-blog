export type CommentTargetType = "post" | "guestbook";

export interface GitHubUser {
  id: number;
  login: string;
  avatarUrl: string;
  profileUrl: string;
}

export interface CommentAuthor {
  githubId: number;
  login: string;
  avatarUrl: string;
  profileUrl: string;
}

export interface CommentEntry {
  id: string;
  targetType: CommentTargetType;
  targetId: string;
  parentId: string | null;
  author: CommentAuthor;
  body: string;
  createdAt: string;
}

export interface CommentNode extends CommentEntry {
  replies: CommentNode[];
}

export interface FlatComment {
  comment: CommentNode;
  depth: number;
}

export const MAX_COMMENT_LENGTH = 2000;
export const MAX_REPLY_DEPTH = 10;
export const GUESTBOOK_TARGET_ID = "guestbook";

export function isCommentTargetType(value: unknown): value is CommentTargetType {
  return value === "post" || value === "guestbook";
}

export function normalizeTargetId(
  targetType: CommentTargetType,
  targetId: string | null | undefined,
) {
  if (targetType === "guestbook") return GUESTBOOK_TARGET_ID;
  return (targetId ?? "").trim();
}

export function buildCommentTree(entries: CommentEntry[]): CommentNode[] {
  const nodes = new Map<string, CommentNode>();
  const sorted = [...entries].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt),
  );
  sorted.forEach((entry) => {
    nodes.set(entry.id, { ...entry, replies: [] });
  });

  const roots: CommentNode[] = [];
  sorted.forEach((entry) => {
    const node = nodes.get(entry.id)!;
    const parent = entry.parentId ? nodes.get(entry.parentId) : undefined;
    if (parent) parent.replies.push(node);
    else roots.push(node);
  });
  return roots;
}

export function flattenCommentTree(nodes: CommentNode[]): FlatComment[] {
  const result: FlatComment[] = [];
  const visit = (items: CommentNode[], depth: number) => {
    for (const comment of items) {
      result.push({ comment, depth });
      if (comment.replies.length) visit(comment.replies, depth + 1);
    }
  };
  visit(nodes, 0);
  return result;
}
