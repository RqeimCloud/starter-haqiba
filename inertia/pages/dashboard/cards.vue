<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { ArrowRight, Printer } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import QrImage from '~/components/qr_image.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import type { StudentItem } from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

defineProps<{ students: StudentItem[] }>()
const { t } = useI18n()
const print = () => window.print()
</script>

<template>
  <AppLayout>
    <Head :title="t('cards.title')" />
    <div class="no-print flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="text-2xl font-semibold tracking-tight">{{ t('cards.title') }}</h1>
        <p class="text-muted-foreground mt-1 max-w-prose">{{ t('cards.lead') }}</p>
      </div>
      <div class="flex gap-2">
        <Link route="students.index" :class="buttonVariants({ variant: 'ghost' })">
          <ArrowRight class="ltr:-scale-x-100" />{{ t('cards.back') }}
        </Link>
        <Button :disabled="students.length === 0" @click="print">
          <Printer />{{ t('cards.print') }}
        </Button>
      </div>
    </div>

    <p v-if="students.length === 0" class="text-muted-foreground mt-10 text-center">
      {{ t('cards.empty') }}
    </p>
    <div v-else class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 print:grid-cols-4">
      <article
        v-for="student in students"
        :key="student.id"
        class="flex break-inside-avoid flex-col items-center gap-2 rounded-xl border bg-white p-3 text-center text-[#0b2a2b]"
      >
        <img :src="'/icons/icon-192.png'" alt="" width="28" height="28" class="size-7" />
        <p class="w-full text-sm leading-6 font-bold break-words">{{ student.fullName }}</p>
        <p class="text-xs text-[#4b6264]">
          {{ student.className }}
          <span v-if="student.studentNo"> · {{ t('cards.roster') }} {{ student.studentNo }}</span>
        </p>
        <div class="aspect-square w-3/4">
          <QrImage :value="student.code" :alt="student.code" />
        </div>
        <p dir="ltr" class="font-mono text-xs tracking-widest">{{ student.code }}</p>
      </article>
    </div>
  </AppLayout>
</template>
