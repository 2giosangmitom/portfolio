export interface PostLike {
  path: string;
  title: string;
  description: string;
  date: string;
  tags?: string[];
  draft?: boolean;
  body?: unknown;
}

/**
 * Drafts exist only on the author's machine: `pnpm dev` shows them, production
 * builds never do (files are also excluded from the content DB in prod — see
 * `content.config.ts`). This filter is the second line of defence.
 */
export function isPostVisible(post: PostLike): boolean {
  return import.meta.dev || !post.draft;
}

export function visiblePosts<T extends PostLike>(posts: T[] | null | undefined): T[] {
  return (posts ?? []).filter(isPostVisible);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(date),
  );
}

function collectText(node: unknown, out: string[]): void {
  // Nuxt Content v3 bodies are minimark trees: `[tag, attrs, ...children]`
  // with plain strings as text nodes. Code blocks don't count as reading.
  if (typeof node === "string") {
    out.push(node);
    return;
  }
  if (Array.isArray(node)) {
    if (node[0] === "pre" || node[0] === "code") return;
    node.forEach((child) => collectText(child, out));
    return;
  }
  if (!node || typeof node !== "object") return;
  const record = node as Record<string, unknown>;
  if (Array.isArray(record.value)) collectText(record.value, out);
  else if (typeof record.value === "string" && record.type === "text") out.push(record.value);
  if (Array.isArray(record.children)) record.children.forEach((child) => collectText(child, out));
}

export function readingMinutes(post: PostLike): number {
  const parts: string[] = [];
  collectText(post.body, parts);
  const words = parts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** Badge props for UBlogPost / UBadge: drafts get a warning chip, everything else stays quiet. */
export function postBadge(post: PostLike) {
  return post.draft
    ? { label: "Draft", color: "warning" as const, variant: "soft" as const }
    : undefined;
}
