<script setup lang="ts">
const colorMode = useColorMode();
</script>

<template>
  <span class="inline-flex items-center gap-x-2">
    <NuxtPicture
      :src="colorMode.value === 'dark' ? '/images/logo-light.svg' : '/images/logo-dark.svg'"
      alt="Chien Vo Quang logo"
      width="32"
      height="32"
      format="svg"
      class="shrink-0"
    />
    <span class="font-heading">Chien Vo Quang</span>
  </span>
</template>
