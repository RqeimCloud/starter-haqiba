<script setup lang="ts">
import { Languages } from '@lucide/vue'
import { Link } from '@adonisjs/inertia/vue'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/** `compact`: the icon alone (the desktop rail), named for screen readers. */
defineProps<{ compact?: boolean }>()
const { t, locale } = useI18n()
</script>

<template>
  <Link
    route="locale.update"
    :params="{ locale: locale === 'ar' ? 'en' : 'ar' }"
    method="post"
    as="button"
    preserve-scroll
    :class="buttonVariants({ variant: 'ghost', size: compact ? 'icon' : 'sm' })"
    v-bind="compact ? { 'aria-label': t('nav.language'), 'title': t('nav.language') } : {}"
  >
    <Languages />
    <template v-if="!compact">{{ t('nav.language') }}</template>
  </Link>
</template>
