<script setup lang="ts">
import type { ButtonProps } from "@nuxt/ui";

useSeoMeta({
  title: "Home",
  description: "Personal website of Chien Vo Quang, a software engineer from Hue, Vietnam.",
});

const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const { data: posts } = await useAsyncData("home-posts", () =>
  queryCollection("posts").order("date", "DESC").limit(3).all(),
);
const { data: projectData } = await useAsyncData("home-projects", () =>
  queryCollection("projects").first(),
);

const recentPosts = computed(() => posts.value ?? []);
const blogPosts = computed(() =>
  recentPosts.value.map((post) => ({
    title: post.title,
    description: post.description,
    date: post.date,
    to: post.path,
  })),
);
const featuredProjects = computed(() => projectData.value?.projects.slice(0, 2) ?? []);

const links: ButtonProps[] = [
  {
    label: "View projects",
    to: "/projects",
    color: "primary",
    variant: "solid",
    trailingIcon: "i-lucide-arrow-right",
    size: "lg",
  },
  {
    label: "Read my writing",
    to: "/posts",
    color: "neutral",
    variant: "outline",
    icon: "i-lucide-pen-line",
    size: "lg",
  },
];

const stack = [
  { name: "Java", icon: "simple-icons:openjdk" },
  { name: "TypeScript", icon: "simple-icons:typescript" },
  { name: "Python", icon: "simple-icons:python" },
  { name: "Vue.js", icon: "simple-icons:vuedotjs" },
  { name: "Spring", icon: "simple-icons:spring" },
  { name: "FastAPI", icon: "simple-icons:fastapi" },
  { name: "Solidity", icon: "simple-icons:solidity" },
  { name: "Rust", icon: "simple-icons:rust" },
  { name: "Neovim", icon: "simple-icons:neovim" },
  { name: "Lua", icon: "simple-icons:lua" },
];
</script>

<template>
  <UMain>
    <UPageHero
      v-if="author"
      :title="author.name"
      description="I'm Chien, a software engineer from Hue, Vietnam. I work across data engineering, blockchain and Web3, and AI, mostly on tools other engineers have to live with. After hours I build Neovim plugins and small games, and occasionally write down what they taught me."
      :links="links"
      orientation="horizontal"
    >
      <GithubAvatar
        :username="author.github"
        :name="author.name"
        class="mx-auto aspect-square w-full max-w-80 rounded-full object-cover ring-2 ring-primary ring-offset-4 ring-offset-default"
      />
    </UPageHero>

    <UContainer>
      <UMarquee pause-on-hover class="border-y border-default py-4" aria-label="Tools I use">
        <span
          v-for="tool in stack"
          :key="tool.name"
          class="mx-4 inline-flex items-center gap-2 text-sm font-medium text-toned"
        >
          <UIcon :name="tool.icon" class="size-4" aria-hidden="true" />
          {{ tool.name }}
        </span>
      </UMarquee>
    </UContainer>

    <UPageSection
      v-if="featuredProjects.length"
      title="Selected work"
      description="Open source plugins I built for the editor I live in."
      :links="[
        {
          label: 'All projects',
          to: '/projects',
          trailingIcon: 'i-lucide-arrow-right',
          color: 'neutral',
          variant: 'outline',
        },
      ]"
    >
      <UPageGrid :ui="{ base: 'sm:grid-cols-2 lg:grid-cols-2' }">
        <ProjectCard v-for="project in featuredProjects" :key="project.url" :project="project" />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="recentPosts.length"
      title="Recent writing"
      description="Smart contracts, retrieval pipelines, a Rust game loop, and my Neovim setup."
      :links="[
        {
          label: 'All writing',
          to: '/posts',
          trailingIcon: 'i-lucide-arrow-right',
          color: 'neutral',
          variant: 'outline',
        },
      ]"
    >
      <UBlogPosts :posts="blogPosts" />
    </UPageSection>

    <UPageSection title="Proof of work" description="Every public contribution, year by year.">
      <GitHubContributions />
    </UPageSection>
  </UMain>
</template>
