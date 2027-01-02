<script setup lang="ts">
const { data: projectData } = await useAsyncData("projects", () =>
  queryCollection("projects").first(),
);
const { data: author } = await useAsyncData("projects-author", () =>
  queryCollection("author").first(),
);

const projectGroups = computed(() => {
  return (
    (projectData.value && Object.groupBy(projectData.value.projects, (project) => project.category)) ||
    null
  );
});

const projectCount = computed(() => projectData.value?.projects.length ?? 0);
const categoryCount = computed(() => (projectGroups.value ? Object.keys(projectGroups.value).length : 0));

useSeoMeta({
  title: "Projects",
  description: "Selected software projects by Chien Vo Quang.",
});
</script>

<template>
  <UMain>
    <UContainer>
      <UPage>
        <template #left>
          <UPageAside>
            <UCard variant="subtle">
              <p class="font-display text-3xl font-semibold text-highlighted">
                {{ projectCount }}
              </p>
              <p class="mt-1 text-sm text-muted">
                public {{ projectCount === 1 ? "project" : "projects" }} in {{ categoryCount }}
                {{ categoryCount === 1 ? "area" : "areas" }}
              </p>
              <USeparator class="my-4" />
              <UButton
                v-if="author?.socials.length"
                :to="author.socials[0].href"
                target="_blank"
                rel="noopener noreferrer"
                icon="simple-icons:github"
                label="GitHub profile"
                trailing-icon="i-lucide-arrow-up-right"
                color="neutral"
                variant="outline"
                block
                size="sm"
              />
            </UCard>
          </UPageAside>
        </template>

        <UPageBody>
          <UPageHeader
            headline="Open source"
            title="Projects"
            description="Tools I build for myself first, then tidy up enough to share. Most of them live inside Neovim — the editor where I spend most of my working hours."
          />

          <div v-if="projectGroups" class="mt-4 space-y-14">
            <section
              v-for="(groupItems, groupName) in projectGroups"
              :key="groupName"
              :aria-labelledby="`project-group-${groupName}`"
            >
              <div class="mb-5 flex items-center gap-3">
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

              <UPageGrid>
                <ProjectCard
                  v-for="project in groupItems ?? []"
                  :key="project.url"
                  :project="project"
                />
              </UPageGrid>
            </section>

            <UAlert
              color="info"
              variant="soft"
              icon="i-lucide-flask-conical"
              title="The rest is experiments"
              description="Half-finished ideas, forks, and learning projects live on GitHub too. Some of them are where the next real tool comes from."
              :actions="[{ label: 'Browse GitHub', to: 'https://github.com/2giosangmitom', target: '_blank', trailingIcon: 'i-lucide-arrow-up-right', color: 'neutral', variant: 'outline' }]"
            />
          </div>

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
