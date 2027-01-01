import { defineContentConfig, defineCollection, z } from "@nuxt/content";

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: "page",
      source: "posts/*/*.md",
    }),
    author: defineCollection({
      type: "page",
      source: "author.md",
      schema: z.object({
        name: z.string(),
      }),
    }),
  },
});
