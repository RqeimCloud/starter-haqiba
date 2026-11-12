<script setup lang="ts">
import { Link } from '@adonisjs/inertia/vue'
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <Link route="home" class="flex items-center gap-2 font-semibold tracking-tight">
    <span
      class="bg-primary text-primary-foreground grid size-7 place-items-center rounded-[22%] text-sm"
      aria-hidden="true"
      >A</span
    >
    <span>{{ t('name') }}</span>
  </Link>
</template>
