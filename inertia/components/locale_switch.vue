<script setup lang="ts">
import { Languages } from '@lucide/vue'
import { buttonVariants } from '~/components/ui/button'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'

/** `compact`: the icon alone (the desktop rail), named for screen readers. */
defineProps<{ compact?: boolean }>()
const { t, locale } = useI18n()
</script>

<template>
  <!-- A plain link, not an Inertia visit: the page reloads whole in the new language. -->
  <a
    :href="urlFor('locale.update', { locale: locale === 'ar' ? 'en' : 'ar' })"
    :class="buttonVariants({ variant: 'ghost', size: compact ? 'icon' : 'sm' })"
    v-bind="compact ? { 'aria-label': t('nav.language'), 'title': t('nav.language') } : {}"
  >
    <Languages />
    <template v-if="!compact">{{ t('nav.language') }}</template>
  </a>
</template>
