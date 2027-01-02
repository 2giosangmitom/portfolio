<script setup lang="ts">
import type { ContentNavigationItem } from "@nuxt/content";

useHead({ htmlAttrs: { lang: "en" } });

useSeoMeta({
  titleTemplate: "%s - Chien Vo Quang",
  description:
    "Personal website of Chien Vo Quang — software & data engineer from Hue, Vietnam. Neovim plugins, open source, and notes on building small tools well.",
  ogSiteName: "Chien Vo Quang",
  ogType: "website",
});

const { data: rawNavigation } = await useAsyncData("navigation", () =>
  queryCollectionNavigation("posts"),
);
const { data: allPosts } = await useAsyncData("navigation-post-meta", () =>
  queryCollection("posts").select("path", "draft").all(),
);

/** In production, draft posts must not leak into ⌘K search via the navigation tree. */
function filterDrafts(items: ContentNavigationItem[] | undefined): ContentNavigationItem[] {
  if (import.meta.dev || !items) return items ?? [];
  const draftPaths = new Set((allPosts.value ?? []).filter((p) => p.draft).map((p) => p.path));
  const walk = (list: ContentNavigationItem[]): ContentNavigationItem[] =>
    list
      .filter((item) => !item.path || !draftPaths.has(item.path))
      .map((item) => (item.children ? { ...item, children: walk(item.children) } : item));
  return walk(items);
}

const navigation = computed(() => filterDrafts(rawNavigation.value));
</script>

<template>
  <UApp>
    <ClientOnly>
      <LazyUContentSearch :navigation="navigation" />
    </ClientOnly>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
