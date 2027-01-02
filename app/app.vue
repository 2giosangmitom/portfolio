<script setup lang="ts">
useHead({ htmlAttrs: { lang: "en" } });

useSeoMeta({
  titleTemplate: "%s - Chien Vo Quang",
  description:
    "Personal website of Chien Vo Quang — software engineer from Hue, Vietnam, working across data, blockchain, and AI.",
  ogSiteName: "Chien Vo Quang",
  ogType: "website",
});

const { data: author } = await useAsyncData("search-author", () =>
  queryCollection("author").first(),
);
const { data: posts } = await useAsyncData("search-posts", () =>
  queryCollection("posts")
    .select("title", "path", "description", "date")
    .order("date", "DESC")
    .all(),
);
const { status: searchStatus, search } = useSearchCollection("posts");

// With an async `search` function, UContentSearch swaps the navigation
// group for live results, so posts go into `links` to show when idle.
const searchLinks = computed(() => [
  { label: "Home", icon: "i-lucide-house", to: "/", description: "Introduction and recent work" },
  {
    label: "Projects",
    icon: "i-lucide-folder-git-2",
    to: "/projects",
    description: "Open source tools",
  },
  {
    label: "Writing",
    icon: "i-lucide-pen-line",
    to: "/posts",
    description: "Technical notes and essays",
  },
  {
    label: "About",
    icon: "i-lucide-user",
    to: "/about",
    description: "Background and fields I work in",
  },
  ...(posts.value ?? []).map((post) => ({
    label: post.title,
    icon: "i-lucide-file-text",
    to: post.path,
    description: post.description,
  })),
  ...(author.value?.socials.map((social) => ({
    label: social.name,
    icon: social.icon,
    to: social.href,
    target: "_blank" as const,
    description: `Find me on ${social.name}`,
  })) ?? []),
]);
</script>

<template>
  <UApp>
    <ClientOnly>
      <LazyUContentSearch
        :links="searchLinks"
        :search="search"
        :search-status="searchStatus"
        placeholder="Search posts and pages…"
      />
    </ClientOnly>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
