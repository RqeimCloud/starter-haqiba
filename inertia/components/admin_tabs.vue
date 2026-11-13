<script setup lang="ts">
import { usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

const page = usePage()
const { t } = useI18n()
const tabs = [
  { route: 'admin', key: 'users' },
  { route: 'admin.errors', key: 'errors' },
  { route: 'admin.activity', key: 'activity' },
] as const
const active = (route: (typeof tabs)[number]['route']) => page.url.split('?')[0] === urlFor(route)
</script>

<template>
  <nav class="bg-muted mb-6 inline-flex rounded-lg p-1" :aria-label="t('nav.admin')">
    <Link
      v-for="tab in tabs"
      :key="tab.route"
      :route="tab.route"
      prefetch
      :aria-current="active(tab.route) ? 'page' : undefined"
      :class="
        cn(
          'text-muted-foreground rounded-md px-3 py-1.5 text-sm font-medium',
          active(tab.route) && 'bg-background text-foreground shadow-sm'
        )
      "
      >{{ t(`admin.tabs.${tab.key}`) }}</Link
    >
  </nav>
</template>
