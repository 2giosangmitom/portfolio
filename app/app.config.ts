export default defineAppConfig({
  ui: {
    colors: {
      primary: "persimmon",
      secondary: "teal",
      success: "green",
      info: "sky",
      warning: "amber",
      error: "red",
      neutral: "stone",
    },
    // Serif display face for titles, set once here instead of per page.
    // Spacing stays at Nuxt UI defaults — sections breathe on their own.
    pageHero: {
      slots: {
        title: "font-display",
      },
    },
    pageHeader: {
      slots: {
        title: "font-display text-4xl sm:text-5xl",
      },
    },
    pageSection: {
      slots: {
        title: "font-display",
        // Slightly tighter than the default py-16 → lg:py-32.
        container: () => "flex flex-col lg:grid py-12 sm:py-16 gap-8 sm:gap-16",
      },
    },
    contentSurround: {
      slots: {
        // Long post titles wrap instead of truncating mid-word.
        linkTitle: "text-wrap whitespace-normal",
      },
    },
    footer: {
      slots: {
        // Roomier than the default py-8 lg:py-4, especially above the footer.
        container: "pt-10 pb-8 lg:pt-12 lg:pb-10",
      },
    },
    blogPost: {
      slots: {
        title: "font-display",
      },
    },
    card: {
      slots: {
        // Keep cards on the same radius token as every other component.
        root: "rounded-[var(--ui-radius)]",
      },
    },
  },
});
