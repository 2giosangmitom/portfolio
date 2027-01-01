<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const route = useRoute();

const siteLinks = [
  { label: "About", to: "/about" },
  { label: "Posts", to: "/posts" },
  { label: "Projects", to: "/projects" },
];

const navigationItems = computed<NavigationMenuItem[]>(() =>
  siteLinks.map((item) => ({
    ...item,
    active: route.path === item.to || route.path.startsWith(`${item.to}/`),
  })),
);

const year = new Date().getFullYear();
</script>

<template>
  <div>
    <UHeader>
      <template #title>
        <NuxtLink to="/" aria-label="Chien Vo Quang home">
          <PageLogo />
        </NuxtLink>
      </template>

      <UNavigationMenu :items="navigationItems" variant="link" />

      <template #right>
        <UTooltip text="Search posts">
          <UContentSearchButton />
        </UTooltip>

        <UTooltip text="Toggle color mode">
          <UColorModeButton />
        </UTooltip>
      </template>

      <template #body>
        <UNavigationMenu :items="navigationItems" orientation="vertical" class="-mx-2.5" />
      </template>
    </UHeader>

    <slot />

    <USeparator type="dashed" class="h-px">
      <UColorModeImage
        light="/images/logo-dark.svg"
        dark="/images/logo-light.svg"
        width="32"
        height="32"
        class="size-8 shrink-0"
      />
    </USeparator>

    <UFooter>
      <template #left>
        <p class="text-muted text-sm">&copy; {{ year }} {{ author?.name }}</p>
      </template>

      <template #right>
        <UTooltip v-for="social in author?.socials ?? []" :key="social.name" :text="social.name">
          <UButton
            color="neutral"
            variant="ghost"
            :to="social.href"
            target="_blank"
            rel="noopener noreferrer"
            :icon="social.icon"
            :aria-label="social.name"
          />
        </UTooltip>
      </template>
    </UFooter>
  </div>
</template>
