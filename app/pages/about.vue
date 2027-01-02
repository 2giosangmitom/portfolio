<script setup lang="ts">
const { data: about } = await useAsyncData("about", () => queryCollection("about").first());
const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const { data: projectData } = await useAsyncData("about-projects", () =>
  queryCollection("projects").first(),
);
const colorMode = useColorMode();

const principles = [
  {
    icon: "i-lucide-compass",
    title: "Start with the problem",
    description:
      "Tools are easy to fall in love with; problems are what keep software honest. I try to name the actual friction before reaching for a framework, a plugin, or a rewrite.",
  },
  {
    icon: "i-lucide-hammer",
    title: "Understand the tool",
    description:
      "If I rely on something every day — an editor, a database, a build system — I want to know how it works underneath. Reading the manual is a feature, not a chore.",
  },
  {
    icon: "i-lucide-shield-check",
    title: "Simple, reliable, maintainable",
    description:
      "Small, understandable solutions age better than clever ones. Fewer moving parts means fewer 3 a.m. surprises, and code the next person can actually read.",
  },
];

type TechStackSkill = {
  name: string;
  icon: string;
  darkIcon?: string;
  colors: {
    light: string;
    dark: string;
  };
};

type TechStackCategory = {
  id: string;
  name: string;
  skills: TechStackSkill[];
};

const techStacks: TechStackCategory[] = [
  {
    id: "programming-languages",
    name: "Programming languages",
    skills: [
      { name: "Java", icon: "simple-icons:openjdk", colors: { light: "#000000", dark: "#ED8B00" } },
      {
        name: "JavaScript",
        icon: "simple-icons:javascript",
        colors: { light: "#A68B00", dark: "#F7DF1E" },
      },
      {
        name: "TypeScript",
        icon: "simple-icons:typescript",
        colors: { light: "#3178C6", dark: "#3178C6" },
      },
      {
        name: "Effect",
        icon: "simple-icons:effect",
        colors: { light: "#000000", dark: "#FFFFFF" },
      },
      {
        name: "Python",
        icon: "simple-icons:python",
        colors: { light: "#3776AB", dark: "#3776AB" },
      },
      { name: "Rust", icon: "simple-icons:rust", colors: { light: "#000000", dark: "#DEA584" } },
      {
        name: "Solidity",
        icon: "simple-icons:solidity",
        colors: { light: "#363636", dark: "#CBD5E1" },
      },
      { name: "Lua", icon: "simple-icons:lua", colors: { light: "#000080", dark: "#8B9DFF" } },
    ],
  },
  {
    id: "backend",
    name: "Backend",
    skills: [
      {
        name: "Spring",
        icon: "simple-icons:spring",
        colors: { light: "#488C21", dark: "#6DB33F" },
      },
      {
        name: "NestJS",
        icon: "simple-icons:nestjs",
        colors: { light: "#E0234E", dark: "#E0234E" },
      },
      {
        name: "FastAPI",
        icon: "simple-icons:fastapi",
        colors: { light: "#00796B", dark: "#009688" },
      },
    ],
  },
  {
    id: "frontend",
    name: "Frontend",
    skills: [
      {
        name: "Vue.js",
        icon: "simple-icons:vuedotjs",
        colors: { light: "#289E70", dark: "#4FC08D" },
      },
      { name: "React", icon: "simple-icons:react", colors: { light: "#087EA4", dark: "#61DAFB" } },
    ],
  },
  {
    id: "ai",
    name: "AI",
    skills: [
      {
        name: "Mastra",
        icon: "thesvg-color:mastra-dark",
        darkIcon: "thesvg-color:mastra-light",
        colors: { light: "var(--ui-text-highlighted)", dark: "#FFFFFF" },
      },
      {
        name: "Vercel AI SDK",
        icon: "simple-icons:vercel",
        colors: { light: "#000000", dark: "#FFFFFF" },
      },
    ],
  },
];

useSeoMeta({
  title: about.value?.title ?? "About",
  description: about.value?.description ?? "About Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <template #left>
          <UPageAside>
            <div class="sticky top-24 space-y-4">
              <ProfileCard v-if="author" :author="author" />
              <UCard v-if="author?.socials.length" variant="subtle">
                <p class="mb-3 text-sm font-medium text-highlighted">Find me online</p>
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
                    variant="outline"
                    size="sm"
                  />
                </div>
              </UCard>
            </div>
          </UPageAside>
        </template>

        <UPageBody>
          <UPageHeader
            v-if="about"
            headline="About"
            :title="about.title"
            :description="about.description"
            :links="[
              { label: 'View projects', to: '/projects', color: 'primary', trailingIcon: 'i-lucide-arrow-right' },
              { label: 'Read my writing', to: '/posts', color: 'neutral', variant: 'outline', icon: 'i-lucide-pen-line' },
            ]"
          />

          <article v-if="about" class="mt-2">
            <ContentRenderer :value="about" />
          </article>

          <UPageSection
            headline="How I work"
            title="Three working principles"
            description="Not a manifesto — just the habits that survived contact with real projects."
          >
            <UPageGrid>
              <UPageCard
                v-for="principle in principles"
                :key="principle.title"
                :icon="principle.icon"
                :title="principle.title"
                :description="principle.description"
                spotlight
                highlight
                highlight-color="primary"
                variant="subtle"
              />
            </UPageGrid>
          </UPageSection>

          <UPageSection
            v-if="projectData?.projects.length"
            headline="Open source"
            title="Things I maintain"
            description="Plugins for the editor I use every day — built to scratch my own itch, kept small enough to maintain alone."
            :links="[{ label: 'All projects', to: '/projects', trailingIcon: 'i-lucide-arrow-right', color: 'neutral', variant: 'outline' }]"
          >
            <UPageGrid>
              <ProjectCard
                v-for="project in projectData.projects"
                :key="project.url"
                :project="project"
              />
            </UPageGrid>
          </UPageSection>

          <UPageSection
            headline="Toolbox"
            title="Tech stack"
            description="What I reach for most days. The list changes; the questions I ask of a tool — does it fit the problem, can I maintain it — do not."
          >
            <UPageGrid>
              <UPageCard
                v-for="category in techStacks"
                :key="category.id"
                :title="category.name"
                variant="outline"
              >
                <template #description>
                  <ul class="mt-3 flex flex-wrap gap-2" :aria-label="category.name">
                    <li v-for="skill in category.skills" :key="skill.name">
                      <UBadge color="neutral" variant="outline" size="md">
                        <UIcon
                          :name="
                            colorMode.value === 'dark'
                              ? (skill.darkIcon ?? skill.icon)
                              : skill.icon
                          "
                          :style="{
                            color: skill.colors[colorMode.value === 'dark' ? 'dark' : 'light'],
                          }"
                          class="size-4"
                          aria-hidden="true"
                        />
                        {{ skill.name }}
                      </UBadge>
                    </li>
                  </ul>
                </template>
              </UPageCard>
            </UPageGrid>
          </UPageSection>
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
