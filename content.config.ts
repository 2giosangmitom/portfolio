import { defineContentConfig, defineCollection } from "@nuxt/content";
import { z } from "zod";

export default defineContentConfig({
  collections: {
    posts: defineCollection({
      type: "page",
      source: "posts/**/*.md",
      schema: z.object({
        title: z.string(),
        description: z.string(),
        date: z.string(),
        tags: z.array(z.string()).default([]),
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
            url: z.url(),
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
        date: z.string().optional(),
        interests: z
          .array(
            z.object({
              name: z.string(),
              note: z.string(),
              icon: z.string(),
            }),
          )
          .default([]),
        techStack: z
          .array(
            z.object({
              name: z.string(),
              skills: z.array(
                z.object({
                  name: z.string(),
                  icon: z.string(),
                  darkIcon: z.string().optional(),
                  colors: z.object({ light: z.string(), dark: z.string() }),
                }),
              ),
            }),
          )
          .default([]),
      }),
    }),
    author: defineCollection({
      type: "page",
      source: "author.md",
      schema: z.object({
        name: z.string(),
        role: z.string().default("Software Engineer"),
        location: z.string().default("Hue, Vietnam"),
        // GitHub username, used with the `github` @nuxt/image provider.
        github: z.string().default("2giosangmitom"),
        socials: z
          .array(
            z.object({
              name: z.string(),
              icon: z.string(),
              href: z.url(),
            }),
          )
          .min(1),
      }),
    }),
  },
});
