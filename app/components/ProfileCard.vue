<script setup lang="ts">
import { motion, useReducedMotion } from "motion-v";

interface AuthorLike {
  name: string;
  role?: string;
  location?: string;
  github?: string;
  socials: { name: string; icon: string; href: string }[];
}

const props = defineProps<{
  author: AuthorLike;
  projectCount?: number;
  postCount?: number;
}>();

const reducedMotion = useReducedMotion();
const github = computed(() => props.author.github ?? "2giosangmitom");
const githubSocial = computed(() => props.author.socials.find((s) => s.name === "GitHub"));
</script>

<template>
  <motion.div
    :initial="reducedMotion ? false : { opacity: 0, y: 12 }"
    :animate="{ opacity: 1, y: 0 }"
    :transition="{ duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' }"
  >
    <UCard>
      <div class="flex flex-col items-center text-center">
        <NuxtLink
          :to="`https://github.com/${github}`"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`${author.name} on GitHub`"
          class="group relative inline-flex rounded-full"
        >
          <NuxtImg
            provider="github"
            :src="github"
            :alt="`${author.name} GitHub avatar`"
            width="240"
            height="240"
            class="size-28 rounded-full object-cover ring-2 ring-primary ring-offset-2 ring-offset-default transition-transform duration-300 group-hover:scale-[1.03] sm:size-32"
          />
          <UBadge
            color="success"
            variant="solid"
            icon="i-lucide-github"
            class="absolute -right-1 bottom-1 rounded-full px-1.5"
            aria-label="Open source on GitHub"
          />
        </NuxtLink>

        <p class="mt-4 font-display text-2xl font-semibold text-highlighted">
          {{ author.name }}
        </p>
        <p v-if="author.role" class="mt-1 text-sm font-medium text-toned">
          {{ author.role }}
        </p>
        <p
          v-if="author.location"
          class="mt-1 inline-flex items-center gap-1 text-sm text-muted"
        >
          <UIcon name="i-lucide-map-pin" class="size-3.5" aria-hidden="true" />
          {{ author.location }}
        </p>

        <div v-if="projectCount || postCount" class="mt-5 flex items-center gap-2">
          <UBadge v-if="projectCount" color="neutral" variant="subtle" size="lg">
            <UIcon name="i-lucide-folder-git-2" class="size-3.5" aria-hidden="true" />
            {{ projectCount }} projects
          </UBadge>
          <UBadge v-if="postCount" color="neutral" variant="subtle" size="lg">
            <UIcon name="i-lucide-pen-line" class="size-3.5" aria-hidden="true" />
            {{ postCount }} {{ postCount === 1 ? "post" : "posts" }}
          </UBadge>
        </div>

        <USeparator class="my-5 w-full" />

        <div class="flex flex-wrap items-center justify-center gap-1.5">
          <UTooltip v-for="social in author.socials" :key="social.name" :text="social.name">
            <UButton
              :to="social.href"
              target="_blank"
              rel="noopener noreferrer"
              :icon="social.icon"
              :aria-label="social.name"
              color="neutral"
              variant="soft"
            />
          </UTooltip>
        </div>

        <UButton
          v-if="githubSocial"
          :to="githubSocial.href"
          target="_blank"
          rel="noopener noreferrer"
          label="Follow on GitHub"
          icon="i-lucide-github"
          trailing-icon="i-lucide-arrow-up-right"
          color="neutral"
          variant="outline"
          block
          class="mt-4"
        />
      </div>
    </UCard>
  </motion.div>
</template>
