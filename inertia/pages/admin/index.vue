<script setup lang="ts">
import { computed } from 'vue'
import { Head, router, usePage } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import { Search } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import AdminTabs from '~/components/admin_tabs.vue'
import ConfirmDialog from '~/components/confirm_dialog.vue'
import { Badge } from '~/components/ui/badge'
import { Button, buttonVariants } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { NativeSelect } from '~/components/ui/native_select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~/components/ui/table'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'

const props = defineProps<{
  total: number
  page: number
  lastPage: number
  search: string
  roles: string[]
  users: {
    id: number
    email: string
    fullName: string | null
    role: string
    owner: boolean
    verified: boolean
    suspended: boolean
    createdAt: string | null
  }[]
}>()

const inertiaPage = usePage()
const { t, date } = useI18n()
const canManage = computed(
  () => inertiaPage.props.user?.permissions.includes('users.manage') ?? false
)

/** Owners (ADMIN_EMAILS) and your own account keep their role and cannot be suspended. */
const canChange = (user: { id: number; owner: boolean }) =>
  canManage.value && !user.owner && user.id !== inertiaPage.props.user?.id

/** The list's own address with the search kept, so paging stays inside the results. */
const pageUrl = (number: number) => {
  const query = new URLSearchParams({ page: String(number) })
  if (props.search) query.set('search', props.search)
  return `${urlFor('admin')}?${query}`
}
const submitSearch = (event: Event) => {
  const search = String(new FormData(event.target as HTMLFormElement).get('search') ?? '')
  router.get(urlFor('admin'), search ? { search } : {}, { preserveState: true })
}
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

    <form role="search" class="mt-6 flex gap-2" @submit.prevent="submitSearch">
      <Input
        name="search"
        type="search"
        :default-value="search"
        :placeholder="t('admin.searchPlaceholder')"
        :aria-label="t('admin.search')"
        class="h-10 max-w-sm"
      />
      <Button type="submit" variant="outline" class="h-10"
        ><Search />{{ t('admin.search') }}</Button
      >
    </form>

    <Card class="mt-4 py-0">
      <CardContent class="px-0">
        <p v-if="users.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('admin.noUsers') }}
        </p>
        <Table v-else>
          <TableHeader>
            <TableRow>
              <TableHead class="ps-6">{{ t('admin.email') }}</TableHead>
              <TableHead>{{ t('admin.name') }}</TableHead>
              <TableHead>{{ t('admin.role') }}</TableHead>
              <TableHead :class="{ 'pe-6': !canManage }">{{ t('admin.joined') }}</TableHead>
              <TableHead v-if="canManage" class="pe-6">
                <span class="sr-only">{{ t('admin.actions') }}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="user in users" :key="user.id">
              <TableCell class="ps-6">
                <span dir="ltr">{{ user.email }}</span>
                <Badge v-if="user.suspended" variant="destructive" class="ms-2">{{
                  t('admin.suspendedBadge')
                }}</Badge>
                <Badge v-else-if="!user.verified" variant="outline" class="ms-2">{{
                  t('admin.unverified')
                }}</Badge>
              </TableCell>
              <TableCell>{{ user.fullName ?? '—' }}</TableCell>
              <TableCell>
                <Form
                  v-if="canChange(user)"
                  route="admin.role"
                  :params="{ id: user.id }"
                  v-slot="{ processing, submit }"
                >
                  <NativeSelect
                    name="role"
                    :value="user.role"
                    :disabled="processing"
                    :aria-label="t('admin.role')"
                    class="h-8"
                    @change="submit()"
                  >
                    <option v-for="role in roles" :key="role" :value="role">
                      {{ t(`admin.roles.${role}`) }}
                    </option>
                  </NativeSelect>
                </Form>
                <span v-else>
                  {{ t(`admin.roles.${user.role}`) }}
                  <Badge v-if="user.owner" variant="secondary" class="ms-1">{{
                    t('admin.owner')
                  }}</Badge>
                </span>
              </TableCell>
              <TableCell class="text-muted-foreground" :class="{ 'pe-6': !canManage }">{{
                date(user.createdAt)
              }}</TableCell>
              <TableCell v-if="canManage" class="pe-6 text-end">
                <Form
                  v-if="canChange(user)"
                  route="admin.suspension"
                  :params="{ id: user.id }"
                  v-slot="{ processing, submit }"
                >
                  <input
                    type="hidden"
                    name="suspended"
                    :value="user.suspended ? 'false' : 'true'"
                  />
                  <Button
                    v-if="user.suspended"
                    type="submit"
                    size="sm"
                    variant="outline"
                    :disabled="processing"
                    >{{ t('admin.restore') }}</Button
                  >
                  <ConfirmDialog
                    v-else
                    :title="t('admin.suspendTitle', { email: user.email })"
                    :description="t('admin.suspendText')"
                    :action="t('admin.suspend')"
                    @confirm="submit()"
                  >
                    <Button type="button" size="sm" variant="ghost" :disabled="processing">{{
                      t('admin.suspend')
                    }}</Button>
                  </ConfirmDialog>
                </Form>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </CardContent>
    </Card>

    <nav
      v-if="lastPage > 1"
      class="mt-4 flex items-center justify-between gap-2"
      :aria-label="t('admin.users')"
    >
      <Link
        v-if="page > 1"
        :href="pageUrl(page - 1)"
        :class="buttonVariants({ variant: 'outline', size: 'sm' })"
        >{{ t('admin.previous') }}</Link
      >
      <span v-else />
      <span class="text-muted-foreground text-sm">{{
        t('admin.page', { page, last: lastPage })
      }}</span>
      <Link
        v-if="page < lastPage"
        :href="pageUrl(page + 1)"
        :class="buttonVariants({ variant: 'outline', size: 'sm' })"
        >{{ t('admin.next') }}</Link
      >
      <span v-else />
    </nav>
  </AppLayout>
</template>
