<script setup lang="ts">
import { Head, router } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import { Check, Search } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import AdminTabs from '~/components/admin_tabs.vue'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

defineProps<{
  status: 'open' | 'resolved'
  reference: string
  entries: {
    id: number
    reference: string
    source: string
    level: string
    message: string
    stack: string | null
    url: string | null
    count: number
    lastSeenAt: string | null
    resolvedAt: string | null
  }[]
}>()

const { t, date } = useI18n()

/** A code a visitor quoted from the error page finds its error, resolved or not. */
const findReference = (event: Event) => {
  const reference = String(new FormData(event.target as HTMLFormElement).get('reference') ?? '')
  router.get(urlFor('admin.errors'), reference ? { reference } : {})
}
</script>

<template>
  <AppLayout>
    <Head :title="t('admin.tabs.errors')" />
    <AdminTabs />
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('admin.tabs.errors') }}</h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('admin.errorsLead') }}</p>
    <p class="text-muted-foreground mt-1 max-w-prose text-sm">{{ t('admin.agentHint') }}</p>

    <form role="search" class="mt-6 flex gap-2" @submit.prevent="findReference">
      <Input
        name="reference"
        dir="ltr"
        :default-value="reference"
        placeholder="A7F3C201"
        :aria-label="t('admin.findReference')"
        class="h-10 max-w-48 font-mono uppercase"
      />
      <Button type="submit" variant="outline" class="h-10"
        ><Search />{{ t('admin.findReference') }}</Button
      >
    </form>

    <div class="mt-4 flex gap-2">
      <Link
        v-for="tab in ['open', 'resolved'] as const"
        :key="tab"
        :href="`${urlFor('admin.errors')}?status=${tab}`"
        :aria-current="status === tab ? 'page' : undefined"
        :class="
          cn(
            'rounded-full border px-3 py-1 text-sm',
            status === tab ? 'bg-foreground text-background' : 'text-muted-foreground'
          )
        "
        >{{ tab === 'open' ? t('admin.open') : t('admin.resolvedTab') }}</Link
      >
    </div>

    <Card class="mt-4 py-0">
      <CardContent class="px-0">
        <p v-if="entries.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('admin.noErrors') }}
        </p>
        <ul v-else class="divide-y">
          <li v-for="error in entries" :key="error.id" class="grid gap-2 px-4 py-4 sm:px-6">
            <div class="flex flex-wrap items-center gap-2">
              <Badge variant="outline" dir="ltr">{{ error.source }}</Badge>
              <code
                dir="ltr"
                class="text-muted-foreground font-mono text-xs"
                :title="t('admin.reference')"
                >{{ error.reference }}</code
              >
              <Badge v-if="error.level === 'warning'" variant="secondary">{{
                t('admin.warning')
              }}</Badge>
              <span class="text-muted-foreground text-xs">
                {{ t('admin.times', { count: error.count }) }} · {{ t('admin.lastSeen') }}
                {{ date(error.lastSeenAt) }}
              </span>
              <Form
                v-if="!error.resolvedAt"
                route="admin.resolve"
                :params="{ id: error.id }"
                class="ms-auto"
                v-slot="{ processing }"
              >
                <Button type="submit" size="sm" variant="outline" :disabled="processing">
                  <Check />{{ t('admin.resolve') }}
                </Button>
              </Form>
            </div>
            <p class="font-mono text-sm break-words" dir="ltr">{{ error.message }}</p>
            <p v-if="error.url" class="text-muted-foreground font-mono text-xs" dir="ltr">
              {{ error.url }}
            </p>
            <details v-if="error.stack">
              <summary class="text-muted-foreground cursor-pointer text-xs">
                {{ t('admin.stack') }}
              </summary>
              <pre
                dir="ltr"
                class="bg-muted mt-2 overflow-x-auto rounded p-3 text-xs leading-relaxed"
                >{{ error.stack }}</pre>
            </details>
          </li>
        </ul>
      </CardContent>
    </Card>
  </AppLayout>
</template>
