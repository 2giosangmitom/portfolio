<script setup lang="ts">
withDefaults(defineProps<{ username?: string; name?: string }>(), {
  username: "2giosangmitom",
  name: "Chien Vo Quang",
});
</script>

<template>
  <NuxtImg
    provider="github"
    :src="username"
    :alt="`${name} GitHub avatar`"
    width="460"
    height="460"
    class="rounded-full object-cover"
  />
</template>
