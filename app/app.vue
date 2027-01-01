<script setup lang="ts">
useSeoMeta({
  titleTemplate: "%s - Chien Vo Quang",
});

const { data: navigation } = await useAsyncData("navigation", () =>
  queryCollectionNavigation("posts"),
);
</script>

<template>
  <UApp>
    <ClientOnly>
      <LazyUContentSearch :navigation="navigation" />
    </ClientOnly>

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
