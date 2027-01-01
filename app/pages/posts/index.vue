<script setup lang="ts">
const { data: posts } = await useAsyncData("posts", () => queryCollection("posts").all());

useSeoMeta({
  title: "Posts",
  description: "Notes and articles by Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <UPageHeader title="Posts" description="Notes on software, data, and open source." />

        <UPageBody>
          <div class="grid gap-6">
            <ul v-if="posts?.length" class="grid">
              <li v-for="(post, index) in posts" :key="post.path">
                <article class="grid gap-3 py-4">
                  <h2><ULink :to="post.path">{{ post.title }}</ULink></h2>
                  <p>{{ post.description }}</p>
                  <ul
                    v-if="post.tags?.length"
                    class="flex flex-wrap gap-2"
                    :aria-label="`${post.title} tags`"
                  >
                    <li v-for="tag in post.tags" :key="tag">
                      <UBadge color="neutral" variant="subtle">{{ tag }}</UBadge>
                    </li>
                  </ul>
                </article>
                <USeparator v-if="index < posts.length - 1" />
              </li>
            </ul>

            <p v-else>No posts published yet.</p>
          </div>
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
