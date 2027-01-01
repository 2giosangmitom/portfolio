<script setup lang="ts">
const { data: projectData } = await useAsyncData("projects", () =>
  queryCollection("projects").first(),
);

const projectGroups = computed(() => {
  return (
    (projectData.value && Object.groupBy(projectData.value.projects, (item) => item.category)) ||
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
          description="A selection of tools and software I've worked on."
        />

        <UPageBody>
          <div class="grid gap-6">
            <div v-if="projectGroups" class="grid gap-6">
              <section
                v-for="(groupItems, groupName) in projectGroups"
                :key="groupName"
                class="grid gap-3"
                :aria-labelledby="groupName"
              >
                <h2 :id="groupName">{{ groupName }}</h2>
                <ul class="grid gap-3">
                  <li v-for="project in groupItems" :key="project.url" class="flex gap-x-1">
                    <ULink :to="project.url" target="_blank" class="text-primary">
                      {{ project.title }}
                    </ULink>
                    <span>{{ project.description }}</span>
                  </li>
                </ul>
              </section>
            </div>
            <p v-else>No projects to display.</p>
          </div>
        </UPageBody>
      </UPage>
    </UContainer>
  </UMain>
</template>
