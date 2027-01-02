<script setup lang="ts">
const { data: projectData } = await useAsyncData("projects", () =>
  queryCollection("projects").first(),
);

const projectGroups = computed(() => {
  return (
    (projectData.value &&
      Object.groupBy(projectData.value.projects, (project) => project.category)) ||
    null
  );
});

useSeoMeta({
  title: "Projects",
  description: "Selected software projects by Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <UPageHeader
          title="Projects"
          description="Tools I built for myself first, then tidied up enough to share. Most of them live inside Neovim, the editor where I spend most of my working hours."
          :links="[
            {
              label: 'GitHub profile',
              to: 'https://github.com/2giosangmitom',
              target: '_blank',
              icon: 'simple-icons:github',
              trailingIcon: 'i-lucide-arrow-up-right',
              color: 'neutral',
              variant: 'outline',
            },
          ]"
        />

        <UPageBody>
          <template v-if="projectGroups">
            <section
              v-for="(groupItems, groupName) in projectGroups"
              :key="groupName"
              :aria-labelledby="`project-group-${groupName}`"
              class="flex flex-col gap-6"
            >
              <div class="flex items-center gap-3">
                <h2
                  :id="`project-group-${groupName}`"
                  class="font-display text-2xl font-semibold text-highlighted"
                >
                  {{ groupName }}
                </h2>
                <UBadge color="neutral" variant="subtle">
                  {{ groupItems?.length }}
                </UBadge>
                <USeparator class="flex-1" />
              </div>

              <UPageGrid :ui="{ base: 'sm:grid-cols-2 lg:grid-cols-2' }">
                <ProjectCard
                  v-for="project in groupItems ?? []"
                  :key="project.url"
                  :project="project"
                />
              </UPageGrid>
            </section>
          </template>

          <UEmpty
            v-else
            icon="i-lucide-folder-git-2"
            title="No projects listed yet"
            description="Projects will appear here once they are added to content/projects.yaml."
          />
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
