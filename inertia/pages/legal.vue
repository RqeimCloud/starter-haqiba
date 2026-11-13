<script setup lang="ts">
import { computed } from 'vue'
import { Head } from '@inertiajs/vue3'
import SiteLayout from '~/layouts/site.vue'
import { useI18n } from '~/lib/i18n'

/** /privacy and /terms. The text lives in resources/lang: edit it there, in both languages. */
const props = defineProps<{ page: 'privacy' | 'terms' }>()

const { t } = useI18n()
const paragraphs = computed(() => t(`legal.${props.page}.body`).split('\n\n'))
</script>

<template>
  <SiteLayout>
    <Head :title="t(`legal.${page}.title`)" />
    <article class="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <h1 class="text-3xl font-semibold tracking-tight">{{ t(`legal.${page}.title`) }}</h1>
      <p class="text-muted-foreground mt-2 text-sm">{{ t('legal.draft') }}</p>
      <div class="mt-8 grid gap-4 leading-relaxed">
        <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
      </div>
    </article>
  </SiteLayout>
</template>
