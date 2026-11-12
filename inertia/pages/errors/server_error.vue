<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import SiteLayout from '~/layouts/site.vue'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <SiteLayout>
    <Head :title="t('errors.serverTitle')" />
    <section class="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <h1 class="text-3xl font-semibold tracking-tight">{{ t('errors.serverTitle') }}</h1>
      <p class="text-muted-foreground mt-2">{{ t('errors.serverBody') }}</p>
      <Link route="home" :class="buttonVariants({ class: 'mt-8' })">{{ t('errors.back') }}</Link>
    </section>
  </SiteLayout>
</template>
