<script setup lang="ts">
const route = useRoute();
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug;

const { data: post } = await useAsyncData(`post-${slug}`, () =>
  queryCollection("posts").path(`/posts/${slug}`).first(),
);

if (!post.value || (!import.meta.dev && post.value.draft)) {
  throw createError({ statusCode: 404, statusMessage: "Post not found" });
}

const { data: author } = await useAsyncData("post-author", () =>
  queryCollection("author").first(),
);
const { data: allPosts } = await useAsyncData("post-siblings", () =>
  queryCollection("posts").order("date", "DESC").all(),
);

const visible = computed(() => visiblePosts(allPosts.value));
const neighbors = computed(() => {
  const index = visible.value.findIndex((p) => p.path === post.value?.path);
  return {
    prev: index >= 0 ? visible.value[index + 1] : undefined,
    next: index > 0 ? visible.value[index - 1] : undefined,
  };
});

const tocLinks = computed(() => post.value?.body?.toc?.links ?? []);
const minutes = computed(() => (post.value ? readingMinutes(post.value) : 1));

useSeoMeta({
  title: post.value.title,
  description: post.value.description,
  ogType: "article",
});
</script>

<template>
  <UMain v-if="post">
    <UContainer>
      <UPage>
        <template #left>
          <UPageAside>
            <template #top>
              <UButton
                to="/posts"
                icon="i-lucide-arrow-left"
                label="All writing"
                color="neutral"
                variant="ghost"
                size="sm"
              />
            </template>
            <UContentToc
              v-if="tocLinks.length > 1"
              title="On this page"
              :links="tocLinks"
              highlight
              :ui="{ linkText: 'text-wrap whitespace-normal' }"
            />
          </UPageAside>
        </template>

        <UPageBody>
          <UAlert
            v-if="post.draft"
            color="warning"
            variant="soft"
            icon="i-lucide-flask-conical"
            title="Draft — work in progress"
            description="This post is only visible in local development. Wording, structure, and conclusions may still change."
            class="mb-8"
          />

          <UPageHeader :title="post.title" :description="post.description">
            <template #headline>
              <UBadge v-if="post.draft" color="warning" variant="soft" icon="i-lucide-flask-conical">
                Draft
              </UBadge>
              <span class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <time :datetime="post.date">{{ formatDate(post.date) }}</time>
                <span aria-hidden="true">·</span>
                <span class="inline-flex items-center gap-1">
                  <UIcon name="i-lucide-clock" class="size-3.5" aria-hidden="true" />
                  {{ minutes }} min read
                </span>
                <span v-if="post.updatedAt" class="inline-flex items-center gap-1">
                  <span aria-hidden="true">·</span>
                  Updated <time :datetime="post.updatedAt">{{ formatDate(post.updatedAt) }}</time>
                </span>
              </span>
            </template>
          </UPageHeader>

          <ul v-if="post.tags?.length" class="mt-6 flex flex-wrap gap-2" aria-label="Post tags">
            <li v-for="tag in post.tags" :key="tag">
              <UBadge color="neutral" variant="subtle" size="md">{{ tag }}</UBadge>
            </li>
          </ul>

          <article class="mt-8">
            <ContentRenderer :value="post" />
          </article>

          <USeparator class="my-10" />

          <UCard v-if="author">
            <div class="flex flex-wrap items-center gap-4">
              <NuxtImg
                provider="github"
                :src="author.github ?? '2giosangmitom'"
                :alt="`${author.name} GitHub avatar`"
                width="128"
                height="128"
                class="size-14 shrink-0 rounded-full object-cover ring ring-default"
              />
              <div class="min-w-0 flex-1">
                <p class="font-display text-lg font-semibold text-highlighted">
                  {{ author.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ author.role }} · {{ author.location }}
                </p>
              </div>
              <UButton
                to="https://github.com/2giosangmitom"
                target="_blank"
                rel="noopener noreferrer"
                icon="simple-icons:github"
                label="GitHub"
                trailing-icon="i-lucide-arrow-up-right"
                color="neutral"
                variant="outline"
                size="sm"
              />
            </div>
          </UCard>

          <nav
            v-if="neighbors.prev || neighbors.next"
            class="mt-8 grid gap-4 sm:grid-cols-2"
            aria-label="More writing"
          >
            <UPageCard
              v-if="neighbors.prev"
              :to="neighbors.prev.path"
              :title="neighbors.prev.title"
              :description="neighbors.prev.description"
              icon="i-lucide-arrow-left"
              variant="subtle"
            >
              <template #header>
                <span class="text-xs font-medium tracking-wide text-dimmed uppercase">
                  Older post
                </span>
              </template>
            </UPageCard>
            <span v-else aria-hidden="true" />
            <UPageCard
              v-if="neighbors.next"
              :to="neighbors.next.path"
              :title="neighbors.next.title"
              :description="neighbors.next.description"
              icon="i-lucide-arrow-right"
              variant="subtle"
            >
              <template #header>
                <span class="text-xs font-medium tracking-wide text-dimmed uppercase">
                  Newer post
                </span>
              </template>
            </UPageCard>
          </nav>
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
