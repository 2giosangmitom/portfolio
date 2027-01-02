export default defineNuxtConfig({
  modules: ["@nuxt/ui", "@nuxt/eslint", "@nuxt/image", "@nuxt/content"],
  css: ["~/assets/css/main.css"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  content: {
    experimental: { sqliteConnector: "native" },
  },
  mdc: {
    highlight: {
      // Dual theme: Shiki emits CSS variables and the prose styles swap
      // them with the color mode. `langs` replaces the default list, so
      // it has to carry every language used in posts.
      theme: { default: "github-light", dark: "github-dark" },
      langs: [
        "javascript",
        "typescript",
        "jsx",
        "tsx",
        "vue",
        "json",
        "yaml",
        "bash",
        "markdown",
        "css",
        "html",
        "lua",
        "solidity",
        "python",
        "rust",
        "toml",
      ],
    },
  },
  ui: {
    eslint: true,
  },
  runtimeConfig: {
    // Set NUXT_GITHUB_TOKEN in the environment. The contribution calendar
    // is a GraphQL-only field, so anonymous reads cannot reach it.
    githubToken: "",
  },
  icon: {
    serverBundle: {
      collections: ["lucide", "simple-icons", "thesvg-color"],
    },
  },
  app: {
    head: {
      meta: [{ name: "viewport", content: "width=device-width, initial-scale=1" }],
      // @theme declares the fonts; @nuxt/fonts loads them. The previous config
      // only named fonts, so pages fell back to system fonts.
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
  image: {
    providers: {
      github: {},
    },
  },
  routeRules: {
    "/about": { prerender: true },
    "/posts": { prerender: true },
    "/posts/**": { prerender: true },
    "/projects": { prerender: true },
  },
});
