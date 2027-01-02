<script setup lang="ts">
useSeoMeta({
  title: "Writing",
  description: "Notes and articles by Chien Vo Quang.",
});

const { data: posts } = await useAsyncData("posts", () =>
  queryCollection("posts").order("date", "DESC").all(),
);

const allPosts = computed(() => posts.value ?? []);
const tags = computed(() => [...new Set(allPosts.value.flatMap((p) => p.tags ?? []))].sort());

const search = ref("");
const activeTag = ref<string | null>(null);

const filtered = computed(() =>
  allPosts.value.filter((post) => {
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
  })),
);

function toggleTag(tag: string) {
  activeTag.value = activeTag.value === tag ? null : tag;
}

function resetFilters() {
  search.value = "";
  activeTag.value = null;
}
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <UPageHeader
          title="Writing"
          description="Technical notes, mostly. Smart contracts, retrieval pipelines, a Rust game loop, and how my editor is wired."
        />

        <UPageBody>
          <div class="flex flex-col gap-4">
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

          <UBlogPosts v-if="filtered.length" :posts="blogPosts" />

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
            description="New notes are being written. Check back soon."
          />
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
