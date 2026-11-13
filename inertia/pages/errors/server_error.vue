<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import SiteLayout from '~/layouts/site.vue'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

defineProps<{ reference: string | null }>()

const { t } = useI18n()
</script>

<template>
  <SiteLayout>
    <Head :title="t('errors.serverTitle')" />
    <section class="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
      <h1 class="text-3xl font-semibold tracking-tight">{{ t('errors.serverTitle') }}</h1>
      <p class="text-muted-foreground mt-2">{{ t('errors.serverBody') }}</p>
      <!-- The same code is on the error in /admin/errors: quoting it finds the exact failure. -->
      <p v-if="reference" class="text-muted-foreground mt-4 text-sm">
        {{ t('errors.reference') }}
        <code dir="ltr" class="bg-muted text-foreground rounded px-2 py-1 font-mono">{{
          reference
        }}</code>
      </p>
      <Link route="home" :class="buttonVariants({ class: 'mt-8' })">{{ t('errors.back') }}</Link>
    </section>
  </SiteLayout>
</template>
