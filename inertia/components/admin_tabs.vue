<script setup lang="ts">
import { computed } from 'vue'
import { usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

const page = usePage()
const { t } = useI18n()
/** Each tab shows only to a role with its permission; the server checks it again. */
const all = [
  { route: 'admin', key: 'users', permission: 'admin.access' },
  { route: 'admin.errors', key: 'errors', permission: 'errors.manage' },
  { route: 'admin.activity', key: 'activity', permission: 'activity.view' },
] as const
const tabs = computed(() =>
  all.filter((tab) => page.props.user?.permissions.includes(tab.permission))
)
const active = (route: (typeof all)[number]['route']) => page.url.split('?')[0] === urlFor(route)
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
