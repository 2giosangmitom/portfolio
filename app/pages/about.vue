<script setup lang="ts">
const { data: about } = await useAsyncData("about", () => queryCollection("about").first());
const colorMode = useColorMode();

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

useHead({ htmlAttrs: { lang: "en" } });

useSeoMeta({
  title: about.value?.title ?? "About",
  description: about.value?.description ?? "About Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <UPageBody>
          <div v-if="about" class="grid gap-8">
            <ContentRenderer :value="about" />

            <section class="grid gap-6" aria-labelledby="tech-stack">
              <h2 id="tech-stack">Tech stack</h2>

              <div class="grid gap-6">
                <section
                  v-for="category in techStacks"
                  :key="category.id"
                  class="grid gap-3"
                  :aria-labelledby="category.id"
                >
                  <h3 :id="category.id">{{ category.name }}</h3>
                  <ul class="flex flex-wrap gap-2" :aria-label="category.name">
                    <li v-for="skill in category.skills" :key="skill.name">
                      <UBadge color="neutral" variant="outline" size="md">
                        <UIcon
                          :name="
                            colorMode.value === 'dark' ? (skill.darkIcon ?? skill.icon) : skill.icon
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
                </section>
              </div>
            </section>
          </div>
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
