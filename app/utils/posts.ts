export interface PostLike {
  path: string;
  title: string;
  description: string;
  date: string;
  tags?: string[];
  body?: unknown;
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

export function readingMinutes(post: { body?: unknown }): number {
  const parts: string[] = [];
  collectText(post.body, parts);
  const words = parts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
