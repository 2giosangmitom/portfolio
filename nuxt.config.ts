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
      meta: [{ name: "viewport", content: "width=device-width, initial-scale=1" }],
      // Fonts are declared in @theme (app/assets/css/main.css) and self-hosted
      // by @nuxt/fonts — which is why the previous config, naming fonts that
      // nothing ever loaded, rendered everything in fallback system fonts.
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
  image: {
    providers: {
      github: {},
    },
  },
});
