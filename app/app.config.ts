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
    // Editorial display face for hero/page/blog titles — set once here
    // instead of repeating `font-display` classes in every page.
    pageHero: {
      slots: {
        title: "font-display",
        // Default hero padding (py-24 → lg:py-40) is landing-template tall;
        // a personal site should get to the content faster.
        container: () =>
          "flex flex-col lg:grid py-16 sm:py-20 lg:py-24 gap-12 sm:gap-y-16",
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
      },
    },
    blogPost: {
      slots: {
        title: "font-display",
      },
    },
    card: {
      slots: {
        root: "rounded-xl",
      },
    },
  },
});
