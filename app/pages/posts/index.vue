<script setup lang="ts">
useSeoMeta({
  title: "Writing",
  description: "Notes and articles by Chien Vo Quang.",
});

const { data: posts } = await useAsyncData("posts", () =>
  queryCollection("posts").order("date", "DESC").all(),
);

const isDev = import.meta.dev;
const allVisible = computed(() => visiblePosts(posts.value));
const hasDrafts = computed(() => allVisible.value.some((p) => p.draft));
const tags = computed(() => [...new Set(allVisible.value.flatMap((p) => p.tags ?? []))].sort());

const search = ref("");
const activeTag = ref<string | null>(null);

const filtered = computed(() =>
  allVisible.value.filter((post) => {
    const matchesTag = !activeTag.value || (post.tags ?? []).includes(activeTag.value);
    const needle = search.value.trim().toLowerCase();
    const matchesSearch =
      !needle ||
      post.title.toLowerCase().includes(needle) ||
      post.description.toLowerCase().includes(needle) ||
      (post.tags ?? []).some((tag) => tag.toLowerCase().includes(needle));
    return matchesTag && matchesSearch;
  }),
);

const blogPosts = computed(() =>
  filtered.value.map((post) => ({
    title: post.title,
    description: post.description,
    date: post.date,
    to: post.path,
    badge: postBadge(post),
  })),
);

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? null : tag;
}

function resetFilters() {
  search.value = "";
  activeTag.value = null;
}

function sourcePost(path: unknown) {
  return allVisible.value.find((p) => p.path === path);
}
function tagsFor(path: unknown): string[] {
  return sourcePost(path)?.tags ?? [];
}
function minutesFor(path: unknown): number | undefined {
  const found = sourcePost(path);
  return found ? readingMinutes(found) : undefined;
}
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <UPageHeader
          headline="Writing"
          title="Notes on software, data, and tools"
          description="Occasional essays and working notes. Published pieces first — drafts only exist on this machine."
        />

        <UPageBody>
          <UAlert
            v-if="isDev && hasDrafts"
            color="warning"
            variant="soft"
            icon="i-lucide-flask-conical"
            title="Development mode — drafts visible"
            description="Posts marked Draft are work in progress and will not be built for production."
            class="mb-8"
          />

          <div class="mb-8 flex flex-col gap-4">
            <UInput
              v-model="search"
              icon="i-lucide-search"
              size="lg"
              placeholder="Search titles, descriptions, tags…"
              aria-label="Search writing"
              class="w-full sm:max-w-md"
            />
            <div v-if="tags.length" class="flex flex-wrap items-center gap-2">
              <UButton
                label="All"
                size="sm"
                :color="activeTag === null ? 'primary' : 'neutral'"
                :variant="activeTag === null ? 'solid' : 'soft'"
                @click="activeTag = null"
              />
              <UButton
                v-for="tag in tags"
                :key="tag"
                :label="tag"
                size="sm"
                :color="activeTag === tag ? 'primary' : 'neutral'"
                :variant="activeTag === tag ? 'solid' : 'soft'"
                @click="toggleTag(tag)"
              />
              <span class="ms-2 text-sm text-dimmed" role="status">
                {{ filtered.length }} {{ filtered.length === 1 ? "post" : "posts" }}
              </span>
            </div>
          </div>

          <UBlogPosts v-if="filtered.length" :posts="blogPosts">
            <!-- #authors sits inside the card body (pinned to the bottom via
                 the theme's mt-auto) — #footer renders outside the body
                 padding and gets clipped by the card's overflow-hidden. -->
            <template #authors="{ post }">
              <div class="flex flex-wrap items-center gap-2">
                <UBadge
                  v-for="tag in tagsFor(post.to)"
                  :key="tag"
                  color="neutral"
                  variant="subtle"
                >
                  {{ tag }}
                </UBadge>
                <span
                  v-if="minutesFor(post.to) !== undefined"
                  class="ms-auto inline-flex items-center gap-1 text-xs text-dimmed"
                >
                  <UIcon name="i-lucide-clock" class="size-3.5" aria-hidden="true" />
                  {{ minutesFor(post.to) }} min read
                </span>
              </div>
            </template>
          </UBlogPosts>

          <UEmpty
            v-else-if="search || activeTag"
            icon="i-lucide-search-x"
            title="No posts match"
            description="Try a different search term, or clear the filters to see everything."
            :actions="[{ label: 'Clear filters', color: 'primary', onClick: resetFilters }]"
          />
          <UEmpty
            v-else
            icon="i-lucide-pen-line"
            title="Nothing published yet"
            description="The first essays are being written. Check back soon — or, in dev mode, look for drafts."
          />
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
