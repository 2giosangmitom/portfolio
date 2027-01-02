<script setup lang="ts">
export interface ProjectLike {
  title: string;
  description: string;
  category: string;
  url: string;
  icon?: string;
  language?: string;
}

const props = defineProps<{ project: ProjectLike }>();

const categoryIcons: Record<string, string> = {
  Neovim: "i-lucide-terminal",
  "Web app": "i-lucide-globe",
  Library: "i-lucide-package",
  Tool: "i-lucide-wrench",
};

const icon = computed(() => props.project.icon ?? categoryIcons[props.project.category] ?? "i-lucide-code");
const repoPath = computed(() => props.project.url.replace(/^https?:\/\/(www\.)?github\.com\//, ""));
</script>

<template>
  <UPageCard
    :title="project.title"
    :description="project.description"
    :icon="icon"
    :to="project.url"
    target="_blank"
    rel="noopener noreferrer"
    highlight
    highlight-color="primary"
    spotlight
    :ui="{ title: 'font-mono text-base' }"
  >
    <template #footer>
      <div class="flex flex-wrap items-center gap-2">
        <UBadge color="neutral" variant="subtle">
          {{ project.category }}
        </UBadge>
        <UBadge v-if="project.language" color="primary" variant="soft">
          {{ project.language }}
        </UBadge>
        <span class="ms-auto inline-flex items-center gap-1 font-mono text-xs text-dimmed">
          {{ repoPath }}
          <UIcon name="i-lucide-arrow-up-right" class="size-3.5" aria-hidden="true" />
        </span>
      </div>
    </template>
  </UPageCard>
</template>
