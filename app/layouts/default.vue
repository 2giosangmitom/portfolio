<script setup lang="ts">
const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
</script>

<template>
  <div>
    <UHeader>
      <template #title>
        <PageLogo />
      </template>

      <template #right>
        <div v-if="author">
          <UTooltip v-for="social in author.socials" :key="social.name" :text="social.name">
            <UButton
              color="neutral"
              variant="ghost"
              :to="social.href"
              target="_blank"
              :icon="social.icon"
              :aria-label="social.name"
            />
          </UTooltip>
        </div>

        <UTooltip text="Toggle color">
          <UColorModeButton />
        </UTooltip>

        <UTooltip text="Search posts">
          <UContentSearchButton />
        </UTooltip>
      </template>
    </UHeader>

    <slot />

    <UFooter></UFooter>
  </div>
</template>
