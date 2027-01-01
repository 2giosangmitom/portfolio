<script setup lang="ts">
const route = useRoute();
const slug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug;
const { data: post } = await useAsyncData(`post-${slug}`, () =>
  queryCollection("posts").path(`/posts/${slug}`).first(),
);

if (!post.value) {
  throw createError({ statusCode: 404, statusMessage: "Post not found" });
}

useSeoMeta({
  title: post.value.title,
  description: post.value.description,
});
</script>

<template>
  <UMain>
    <UContainer>
      <article v-if="post" class="grid gap-6">
        <UPageHeader :title="post.title" :description="post.description" />

        <ul
          v-if="post.tags?.length"
          class="flex flex-wrap gap-2"
          :aria-label="`${post.title} tags`"
        >
          <li v-for="tag in post.tags ?? []" :key="tag">
            <UBadge color="neutral" variant="subtle">{{ tag }}</UBadge>
          </li>
        </ul>

        <ContentRenderer :value="post" />
      </article>
    </UContainer>
  </UMain>
</template>
