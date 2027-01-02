<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();

useSeoMeta({
  title: props.error.statusMessage ?? "Something went wrong",
});

function handleError() {
  clearError({ redirect: "/" });
}
</script>

<template>
  <UApp>
    <UContainer class="flex min-h-svh items-center justify-center py-16">
      <UError
        :error="error"
        :links="[{ label: 'Back to home', icon: 'i-lucide-house', onClick: handleError }]"
      />
    </UContainer>
  </UApp>
</template>
