<script setup lang="ts">
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <!-- The first stop for the Tab key: jumps over the header to the page itself. -->
  <a
    href="#main"
    class="bg-background focus-visible:ring-ring sr-only z-50 rounded-md border px-4 py-2 text-sm font-medium focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus-visible:ring-2"
    >{{ t('nav.skip') }}</a
  >
</template>
