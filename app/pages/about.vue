<script setup lang="ts">
const { data: about } = await useAsyncData("about", () => queryCollection("about").first());
const { data: author } = await useAsyncData("author", () => queryCollection("author").first());
const { data: projectData } = await useAsyncData("about-projects", () =>
  queryCollection("projects").first(),
);
const colorMode = useColorMode();

useSeoMeta({
  title: about.value?.title ?? "About",
  description: about.value?.description ?? "About Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UPageSection>
      <div class="flex flex-col gap-8 sm:flex-row">
        <GithubAvatar
          v-if="author"
          :username="author.github"
          :name="author.name"
          class="size-24 shrink-0 self-start rounded-full object-cover ring-2 ring-primary ring-offset-4 ring-offset-default sm:sticky sm:top-24 sm:size-32"
        />
        <div v-if="about" class="max-w-3xl">
          <ContentRenderer :value="about" />
          <div v-if="author" class="mt-8 flex flex-wrap gap-2">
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
      </div>
    </UPageSection>

    <UPageSection
      v-if="about?.interests?.length"
      title="What I work on"
      description="The fields I keep coming back to. Some pay the bills. Games are purely for fun."
    >
      <UPageGrid>
        <UPageFeature
          v-for="interest in about.interests"
          :key="interest.name"
          :icon="interest.icon"
          :title="interest.name"
          :description="interest.note"
          :as="{ title: 'h3' }"
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="projectData?.projects.length"
      title="Things I maintain"
      description="Plugins for the editor I use every day, kept small enough to maintain alone."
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
        <ProjectCard
          v-for="project in projectData.projects"
          :key="project.url"
          :project="project"
        />
      </UPageGrid>
    </UPageSection>

    <UPageSection
      v-if="about?.techStack?.length"
      title="Tech stack"
      description="What I reach for most days. The list changes; the questions I ask of a tool do not."
    >
      <UPageGrid :ui="{ base: 'sm:grid-cols-2 lg:grid-cols-2' }">
        <div v-for="category in about.techStack" :key="category.name">
          <h3 class="font-semibold text-highlighted">{{ category.name }}</h3>
          <ul class="mt-2 flex flex-wrap gap-2" :aria-label="category.name">
            <li v-for="skill in category.skills" :key="skill.name">
              <UBadge color="neutral" variant="subtle">
                <UIcon
                  :name="colorMode.value === 'dark' ? (skill.darkIcon ?? skill.icon) : skill.icon"
                  :style="{
                    color: skill.colors[colorMode.value === 'dark' ? 'dark' : 'light'],
                  }"
                  class="size-3.5"
                  aria-hidden="true"
                />
                {{ skill.name }}
              </UBadge>
            </li>
          </ul>
        </div>
      </UPageGrid>
    </UPageSection>
  </UMain>
</template>
