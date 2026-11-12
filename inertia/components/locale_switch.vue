<script setup lang="ts">
import { Languages } from '@lucide/vue'
import { Link } from '@adonisjs/inertia/vue'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const { t, locale } = useI18n()
</script>

<template>
  <Link
    route="locale.update"
    :params="{ locale: locale === 'ar' ? 'en' : 'ar' }"
    method="post"
    as="button"
    preserve-scroll
    :class="buttonVariants({ variant: 'ghost', size: 'sm' })"
  >
    <Languages />
    {{ t('nav.language') }}
  </Link>
</template>
