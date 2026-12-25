<script setup lang="ts">
import { Form } from '@adonisjs/inertia/vue'
import { Undo2 } from '@lucide/vue'
import { Button } from '~/components/ui/button'
import { type Award, signed } from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

/** Latest awards, newest first; `undo` adds the button that takes one back. */
defineProps<{ awards: Award[]; undo?: boolean; showStudent?: boolean }>()
const { t, locale } = useI18n()

const time = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-SA-u-nu-latn' : 'en', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(iso))
    : ''
</script>

<template>
  <ul class="divide-y">
    <li v-for="award in awards" :key="award.id" class="flex min-h-14 items-center gap-3 py-2.5">
      <span
        :class="[
          'grid h-7 min-w-11 place-items-center rounded-lg px-2 text-sm font-semibold tabular-nums',
          award.delta > 0 ? 'bg-success/12 text-success' : 'bg-destructive/10 text-destructive',
        ]"
        dir="ltr"
        >{{ signed(award.delta) }}</span
      >
      <div class="min-w-0 flex-1">
        <p v-if="showStudent" class="truncate text-sm font-medium">{{ award.studentName }}</p>
        <p :class="['truncate', showStudent ? 'text-muted-foreground text-xs' : 'text-sm']">
          {{ award.reasonLabel ?? t('dashboard.manual') }}
        </p>
      </div>
      <time class="text-muted-foreground shrink-0 text-xs" :datetime="award.awardedAt ?? undefined">
        {{ time(award.awardedAt) }}
      </time>
      <Form
        v-if="undo"
        route="scan.undo"
        :params="{ id: award.id }"
        :options="{ preserveScroll: true }"
        v-slot="{ processing }"
      >
        <Button type="submit" variant="ghost" size="sm" :disabled="processing">
          <Undo2 class="rtl:-scale-x-100" />{{ t('scan.undo') }}
        </Button>
      </Form>
    </li>
  </ul>
</template>
