<script setup lang="ts">
import type { ButtonProps } from "@nuxt/ui";

useSeoMeta({
  title: "Home",
  description: "Personal website of Chien Vo Quang, a software and data engineer from Hue, Vietnam.",
});

const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const { data: posts } = await useAsyncData("home-posts", () =>
  queryCollection("posts").order("date", "DESC").all(),
);
const { data: projectData } = await useAsyncData("home-projects", () =>
  queryCollection("projects").first(),
);

const recentPosts = computed(() => visiblePosts(posts.value).slice(0, 3));
const blogPosts = computed(() =>
  recentPosts.value.map((post) => ({
    title: post.title,
    description: post.description,
    date: post.date,
    to: post.path,
    badge: postBadge(post),
  })),
);
const featuredProjects = computed(() => projectData.value?.projects.slice(0, 2) ?? []);
const projectCount = computed(() => projectData.value?.projects.length ?? 0);
const postCount = computed(() => visiblePosts(posts.value).length);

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
  { name: "Rust", icon: "simple-icons:rust" },
  { name: "Neovim", icon: "simple-icons:neovim" },
  { name: "Lua", icon: "simple-icons:lua" },
  { name: "Solidity", icon: "simple-icons:solidity" },
];
</script>

<template>
  <UMain>
    <!-- NOTE: providing #footer replaces UPageHero's default links row,
         so the CTA buttons are rendered here explicitly. -->
    <UPageHero
      v-if="author"
      :headline="`${author.role} · ${author.location}`"
      :title="author.name"
      description="I build small, reliable tools — and occasionally write down what they taught me. Maintainer of Neovim plugins, interested in data, blockchain, AI, and games."
      orientation="horizontal"
    >
      <ProfileCard
        :author="author"
        :project-count="projectCount || undefined"
        :post-count="postCount || undefined"
      />

      <template #footer>
        <div class="space-y-5">
          <div class="flex flex-wrap gap-x-6 gap-y-3">
            <UButton v-for="(link, index) in links" :key="index" v-bind="link" />
          </div>
          <div class="flex flex-wrap gap-2">
            <UButton
              v-for="social in author.socials"
              :key="social.name"
              :to="social.href"
              target="_blank"
              rel="noopener noreferrer"
              :icon="social.icon"
              :label="social.name"
              color="neutral"
              variant="soft"
              size="sm"
            />
          </div>
        </div>
      </template>
    </UPageHero>

    <UContainer>
      <UMarquee pause-on-hover class="border-y border-default py-4" aria-label="Tools I use">
        <UBadge
          v-for="tool in stack"
          :key="tool.name"
          color="neutral"
          variant="outline"
          size="lg"
          class="mx-2"
        >
          <UIcon :name="tool.icon" class="size-4" aria-hidden="true" />
          {{ tool.name }}
        </UBadge>
      </UMarquee>
    </UContainer>

    <UPageSection
      v-if="featuredProjects.length"
      headline="Selected work"
      title="Tools I maintain"
      description="Open source plugins I built for the editor I live in — small, focused, and kept simple on purpose."
      :links="[{ label: 'All projects', to: '/projects', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
    >
      <UPageGrid>
        <ProjectCard v-for="project in featuredProjects" :key="project.url" :project="project" />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="recentPosts.length"
      headline="Writing"
      title="Recent notes"
      description="Essays and working notes on software, data, and the tools in between."
      :links="[{ label: 'All writing', to: '/posts', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
    >
      <UBlogPosts :posts="blogPosts" />
    </UPageSection>

    <UPageSection
      headline="GitHub"
      title="Proof of work"
      description="Contributions and recent public activity — the commit graph rarely lies."
    >
      <GitHubContributions />
    </UPageSection>
  </UMain>
</template>
