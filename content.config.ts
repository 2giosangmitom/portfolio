import { defineContentConfig, defineCollection, z } from "@nuxt/content";

// Drafts live in files named `*.draft.md` (Nuxt Content strips the `.draft`
// suffix from the slug) and carry `draft: true` in frontmatter. They are
// indexed only outside production builds, so a deployed site never contains
// them — not in pages, not in search, not in the content API payload.
const isProduction = process.env.NODE_ENV === "production";

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: "page",
      source: isProduction
        ? { include: "posts/**/*.md", exclude: ["**/*.draft.md"] }
        : "posts/**/*.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        tags: z.array(z.string()).default([]),
        // Drafts are only rendered in local development. See
        // `app/utils/posts.ts` (`visiblePosts`) and the guard in
        // `app/pages/posts/[slug].vue`.
        draft: z.boolean().default(false),
        updatedAt: z.string().optional(),
      }),
    }),
    projects: defineCollection({
      type: "data",
      source: "projects.yaml",
      schema: z.object({
        projects: z.array(
          z.object({
            title: z.string(),
            description: z.string(),
            category: z.string(),
            url: z.string().url(),
            icon: z.string().optional(),
            language: z.string().optional(),
          }),
        ),
      }),
    }),
    about: defineCollection({
      type: "page",
      source: "about.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
      }),
    }),
    author: defineCollection({
      type: "page",
      source: "author.md",
      schema: z.object({
        name: z.string(),
        role: z.string().default("Software & data engineer"),
        location: z.string().default("Hue, Vietnam"),
        // GitHub username, used with the `github` @nuxt/image provider.
        github: z.string().default("2giosangmitom"),
        socials: z
          .array(
            z.object({
              name: z.string(),
              icon: z.string(),
              href: z.string().url(),
            }),
          )
          .min(1),
      }),
    }),
  },
});
