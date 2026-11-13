<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import AppLayout from '~/layouts/app.vue'
import AdminTabs from '~/components/admin_tabs.vue'
import { Badge } from '~/components/ui/badge'
import { Card, CardContent } from '~/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import { useI18n } from '~/lib/i18n'

defineProps<{
  entries: {
    id: number
    door: string
    action: string
    subject: string | null
    email: string | null
    at: string | null
  }[]
}>()

const { t, locale } = useI18n()
const when = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-SA-u-nu-latn' : 'en', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(new Date(iso))
    : ''
</script>

<template>
  <AppLayout>
    <Head :title="t('admin.tabs.activity')" />
    <AdminTabs />
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('admin.tabs.activity') }}</h1>
    <p class="text-muted-foreground mt-1">{{ t('admin.activityLead') }}</p>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <p v-if="entries.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('admin.noActivity') }}
        </p>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="ps-6">{{ t('admin.email') }}</TableHead>
              <TableHead>{{ t('admin.action') }}</TableHead>
              <TableHead class="pe-6">{{ t('admin.when') }}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="entry in entries" :key="entry.id">
              <TableCell class="ps-6" dir="ltr">{{
                entry.email ?? t('admin.deletedUser')
              }}</TableCell>
              <TableCell>
                <div class="flex items-center gap-2">
                  <Badge variant="outline">{{ t(`admin.door.${entry.door}`) }}</Badge>
                  <span class="font-mono text-xs" dir="ltr"
                    >{{ entry.action
                    }}<template v-if="entry.subject"> #{{ entry.subject }}</template></span
                  >
                </div>
              </TableCell>
              <TableCell class="text-muted-foreground pe-6">{{ when(entry.at) }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </AppLayout>
</template>
