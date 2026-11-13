<script setup lang="ts">
import Brand from '~/components/brand.vue'
import FlashToasts from '~/components/flash_toasts.vue'
import SkipLink from '~/components/skip_link.vue'
import LocaleSwitch from '~/components/locale_switch.vue'
import ThemeToggle from '~/components/theme_toggle.vue'
</script>

<template>
  <div
    class="relative flex min-h-dvh flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
  >
    <SkipLink />
    <div class="canvas-grid pointer-events-none absolute inset-0" aria-hidden="true" />
    <header class="relative flex items-center justify-between px-4 py-4 sm:px-6">
      <Brand />
      <div class="flex items-center gap-1">
        <LocaleSwitch />
        <ThemeToggle />
      </div>
    </header>
    <main
      id="main"
      tabindex="-1"
      class="outline-none relative flex flex-1 items-center justify-center px-4 py-8"
    >
      <div class="bg-card w-full max-w-[440px] rounded-[20px] p-7 sm:p-10">
        <slot />
      </div>
    </main>
    <FlashToasts />
  </div>
</template>
