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
  total: number
  users: {
    id: number
    email: string
    fullName: string | null
    verified: boolean
    createdAt: string | null
  }[]
}>()

const { t, date } = useI18n()
</script>

<template>
  <AppLayout>
    <Head :title="t('admin.title')" />
    <AdminTabs />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-2xl font-semibold tracking-tight">{{ t('admin.users') }}</h1>
      <Badge variant="secondary">{{ t('admin.total', { count: total }) }}</Badge>
    </div>
    <p class="text-muted-foreground mt-1">{{ t('admin.lead') }}</p>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead class="ps-6">{{ t('admin.email') }}</TableHead>
              <TableHead>{{ t('admin.name') }}</TableHead>
              <TableHead class="pe-6">{{ t('admin.joined') }}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="user in users" :key="user.id">
              <TableCell class="ps-6">
                <span dir="ltr">{{ user.email }}</span>
                <Badge v-if="!user.verified" variant="outline" class="ms-2">{{
                  t('admin.unverified')
                }}</Badge>
              </TableCell>
              <TableCell>{{ user.fullName ?? '—' }}</TableCell>
              <TableCell class="text-muted-foreground pe-6">{{ date(user.createdAt) }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </AppLayout>
</template>
