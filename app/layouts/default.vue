<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";

const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const route = useRoute();

const siteLinks = [
  { label: "Projects", to: "/projects", icon: "i-lucide-folder-git-2" },
  { label: "Writing", to: "/posts", icon: "i-lucide-pen-line" },
  { label: "About", to: "/about", icon: "i-lucide-user" },
];

const navigationItems = computed<NavigationMenuItem[]>(() =>
  siteLinks.map((item) => ({
    ...item,
    active: route.path === item.to || route.path.startsWith(`${item.to}/`),
  })),
);

const year = new Date().getFullYear();

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}
</script>

<template>
  <div>
    <UHeader>
      <template #title>
        <ULink to="/" class="flex items-center gap-2.5" aria-label="Chien Vo Quang — home">
          <PageLogo />
          <span class="font-display text-lg leading-none font-semibold text-highlighted">
            Chien Vo Quang
          </span>
          <UBadge color="neutral" variant="subtle" size="sm" class="ms-1 hidden sm:inline-flex">
            Hue, VN
          </UBadge>
        </ULink>
      </template>

      <nav aria-label="Primary navigation">
        <UNavigationMenu :items="navigationItems" />
      </nav>

      <template #right>
        <UContentSearchButton color="neutral" variant="ghost" collapsed tooltip />
        <UColorModeButton color="neutral" variant="ghost" />
      </template>

      <template #body>
        <nav aria-label="Mobile navigation">
          <UNavigationMenu :items="navigationItems" orientation="vertical" class="-mx-2.5" />
        </nav>
        <USeparator class="my-4" />
        <p class="text-sm text-muted">
          Software &amp; data engineer from Hue, Vietnam. Neovim plugins, open source, and notes on
          building small tools well.
        </p>
      </template>
    </UHeader>

    <slot />

    <USeparator type="dashed" class="h-px">
      <PageLogo />
    </USeparator>

    <UFooter>
      <template #left>
        <div class="flex flex-col items-center gap-1 lg:items-start">
          <p class="text-sm text-toned">
            &copy; {{ year }} {{ author?.name ?? "Chien Vo Quang" }}
          </p>
          <p class="text-xs text-dimmed">Built with Nuxt &amp; Nuxt UI. No tracking, no noise.</p>
        </div>
      </template>

      <template #default>
        <nav aria-label="Footer navigation" class="flex items-center gap-1">
          <UButton
            v-for="link in siteLinks"
            :key="link.to"
            :to="link.to"
            :label="link.label"
            :icon="link.icon"
            color="neutral"
            variant="ghost"
            size="sm"
          />
        </nav>
      </template>

      <template #right>
        <UTooltip
          v-for="social in author?.socials ?? []"
          :key="social.name"
          :text="social.name"
        >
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
        <UTooltip text="Back to top">
          <UButton
            color="neutral"
            variant="soft"
            icon="i-lucide-arrow-up"
            aria-label="Back to top"
            @click="scrollToTop"
          />
        </UTooltip>
      </template>
    </UFooter>
  </div>
</template>
