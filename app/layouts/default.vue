<template>
  <div>
    <UHeader>
      <template #title>
        <PageLogo />
      </template>

      <template #right>
        <UColorModeButton />
      </template>
    </UHeader>
    <slot />
    <UFooter></UFooter>
  </div>
</template>
