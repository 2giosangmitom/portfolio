<script setup lang="ts">
import type { ContentSurroundLink } from "@nuxt/ui";

const route = useRoute();
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug;

const { data: post } = await useAsyncData(`post-${slug}`, () =>
  queryCollection("posts").path(`/posts/${slug}`).first(),
);

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Post not found" });
}

const { data: author } = await useAsyncData("post-author", () => queryCollection("author").first());
const { data: allPosts } = await useAsyncData("post-siblings", () =>
  queryCollection("posts").order("date", "DESC").all(),
);

const surround = computed(() => {
  const list = [...(allPosts.value ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  const index = list.findIndex((p) => p.path === post.value?.path);
  const toLink = (item: (typeof list)[number] | undefined) =>
    item ? { title: item.title, path: item.path, description: item.description } : undefined;
  // UContentSurround renders [0] on the left and [1] on the right, and
  // keeps an empty spacer for a missing side.
  return [
    toLink(index >= 0 ? list[index + 1] : undefined),
    toLink(index > 0 ? list[index - 1] : undefined),
  ] as unknown as ContentSurroundLink[];
});

const tocItems = computed(() => {
  const flatten = (
    links: { id: string; text: string; depth: number; children?: unknown[] }[],
  ): { id: string; label: string; depth: number }[] =>
    links.flatMap((link) => [
      { id: link.id, label: link.text, depth: Math.max(0, link.depth - 2) },
      ...(link.children ? flatten(link.children as typeof links) : []),
    ]);
  return flatten(post.value?.body?.toc?.links ?? []);
});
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
        <template #right>
          <UPageAside>
            <RailToc v-if="tocItems.length > 1" :items="tocItems" />
          </UPageAside>
        </template>

        <UPageBody>
          <div>
            <UButton
              to="/posts"
              icon="i-lucide-arrow-left"
              label="All writing"
              color="neutral"
              variant="ghost"
              size="sm"
            />
          </div>
          <UPageHeader :title="post.title" :description="post.description">
            <template #headline>
              <span class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
                <time :datetime="post.date">{{ formatDate(post.date) }}</time>
                <span aria-hidden="true">·</span>
                <span class="inline-flex items-center gap-1">
                  <UIcon name="i-lucide-clock" class="size-3.5" aria-hidden="true" />
                  {{ minutes }} min read
                </span>
                <template v-if="post.updatedAt">
                  <span aria-hidden="true">·</span>
                  <span>
                    Updated <time :datetime="post.updatedAt">{{ formatDate(post.updatedAt) }}</time>
                  </span>
                </template>
              </span>
            </template>
          </UPageHeader>

          <ul v-if="post.tags?.length" class="flex flex-wrap gap-2" aria-label="Post tags">
            <li v-for="tag in post.tags" :key="tag">
              <UBadge color="neutral" variant="subtle" size="md">{{ tag }}</UBadge>
            </li>
          </ul>

          <article class="max-w-3xl">
            <ContentRenderer :value="post" />
          </article>

          <USeparator />

          <UCard v-if="author">
            <div class="flex flex-wrap items-center gap-4">
              <GithubAvatar
                :username="author.github"
                :name="author.name"
                class="size-14 shrink-0 rounded-full object-cover ring ring-default"
              />
              <div class="min-w-0 flex-1">
                <p class="font-display text-lg font-semibold text-highlighted">
                  {{ author.name }}
                </p>
                <p class="text-sm text-muted">{{ author.role }} · {{ author.location }}</p>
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

          <UContentSurround v-if="surround[0] || surround[1]" :surround="surround" />
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
