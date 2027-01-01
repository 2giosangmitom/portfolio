export default defineNuxtConfig({
  modules: ["@nuxt/ui", "@nuxt/eslint", "@nuxt/image", "@nuxt/content"],
  css: ["~/assets/css/main.css"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  content: {
    experimental: { sqliteConnector: "native" },
  },
  ui: {
    eslint: true,
  },
  icon: {
    serverBundle: {
      collections: ["lucide", "simple-icons", "thesvg-color"],
    },
  },
  app: {
    head: {
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
  image: {
    providers: {
      github: {},
    },
  },
});
