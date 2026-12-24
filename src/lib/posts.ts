export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  category: string;
  tags: string[];
  featured: boolean;
  readingTime: number;
  content: string;
}

export type PostSummary = Omit<Post, "content">;

interface Frontmatter {
  [key: string]: string | boolean | string[];
}

const modules = import.meta.glob("/content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function parseValue(value: string): string | boolean | string[] {
  const clean = value.trim();
  if (clean === "true" || clean === "false") return clean === "true";
  if (clean.startsWith("[") && clean.endsWith("]")) {
    return clean
      .slice(1, -1)
      .split(",")
      .map((item) => item.trim().replace(/^['"]|['"]$/g, ""))
      .filter(Boolean);
  }
  return clean.replace(/^['"]|['"]$/g, "");
}

function parseMarkdown(source: string) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) throw new Error("文章缺少有效的 Frontmatter");

  const data: Frontmatter = {};
  match[1].split(/\r?\n/).forEach((line) => {
    const separator = line.indexOf(":");
    if (separator < 0) return;
    const key = line.slice(0, separator).trim();
    data[key] = parseValue(line.slice(separator + 1));
  });

  return { data, content: source.slice(match[0].length).trim() };
}

function readingTime(content: string) {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\-[\]()!]/g, " ");
  const chinese = plain.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const words = plain
    .replace(/[\u3400-\u9fff]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(chinese / 350 + words / 200));
}

export const posts: Post[] = Object.entries(modules)
  .map(([path, source]) => {
    const { data, content } = parseMarkdown(source);
    const slug = path.split("/").pop()!.replace(/\.md$/, "");
    return {
      slug,
      title: String(data.title ?? slug),
      description: String(data.description ?? "暂无摘要"),
      date: String(data.date ?? "1970-01-01"),
      updated: data.updated ? String(data.updated) : undefined,
      category: String(data.category ?? "随笔"),
      tags: Array.isArray(data.tags) ? data.tags : [],
      featured: data.featured === true,
      readingTime: readingTime(content),
      content,
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));

export function summarizePost(post: Post): PostSummary {
  return {
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    updated: post.updated,
    category: post.category,
    tags: post.tags,
    featured: post.featured,
    readingTime: post.readingTime,
  };
}

export const postSummaries: PostSummary[] = posts.map(summarizePost);

export const tags = Array.from(new Set(posts.flatMap((post) => post.tags))).sort(
  (a, b) => a.localeCompare(b, "zh-CN"),
);

export function getPost(slug: string) {
  return posts.find((post) => post.slug === slug);
}

export function formatDate(date: string, short = false) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: short ? undefined : "numeric",
    month: short ? "2-digit" : "long",
    day: "2-digit",
  }).format(new Date(`${date}T00:00:00+08:00`));
}
