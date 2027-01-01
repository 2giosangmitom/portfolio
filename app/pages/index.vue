<script setup lang="ts">
import type { ButtonProps } from "@nuxt/ui";

useSeoMeta({
  title: "Home",
  description: "Personal website of Chien Vo Quang",
});

const { data: authorPage } = await useAsyncData("author", () => queryCollection("author").first());

const links = ref<ButtonProps[]>([
  {
    label: "Read my blog",
    to: "/posts",
    color: "primary",
    variant: "solid",
    icon: "lucide:pencil-sparkles",
    size: "md",
  },
  {
    label: "Projects",
    to: "/projects",
    color: "neutral",
    variant: "outline",
    trailingIcon: "lucide:arrow-right",
  },
]);
</script>

<template>
  <UMain>
    <UPageHero
      v-if="authorPage"
      :title="authorPage.name"
      :links="links"
      orientation="horizontal"
      reverse
      :ui="{}"
    >
      <NuxtImg
        provider="github"
        src="2giosangmitom"
        alt="Chien Vo Quang avatar"
        class="rounded"
        width="400"
        height="400"
      />
      <template #body>
        <ContentRenderer :value="authorPage" />
      </template>
    </UPageHero>
  </UMain>
</template>
