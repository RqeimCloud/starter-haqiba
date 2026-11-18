<script setup lang="ts">
import { Link } from '@adonisjs/inertia/vue'
import { useI18n } from '~/lib/i18n'

/** `compact`: the mark alone (the desktop rail); the name stays for screen readers. */
defineProps<{ compact?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <Link route="home" class="flex items-center gap-2 font-semibold tracking-tight">
    <span
      :class="[
        'bg-primary text-primary-foreground grid place-items-center rounded-[22%]',
        compact ? 'size-10 text-lg' : 'size-7 text-sm',
      ]"
      aria-hidden="true"
      >A</span
    >
    <span :class="{ 'sr-only': compact }">{{ t('name') }}</span>
  </Link>
</template>
