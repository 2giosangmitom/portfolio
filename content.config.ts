import { defineContentConfig, defineCollection, z } from "@nuxt/content";

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: "page",
      source: "posts/**/*.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        tags: z.array(z.string()).default([]),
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
