<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import { useClipboard } from '@vueuse/core'
import { Copy, Trash2 } from '@lucide/vue'
import { toast } from 'vue-sonner'
import AppLayout from '~/layouts/app.vue'
import ConfirmDialog from '~/components/confirm_dialog.vue'
import FormField from '~/components/form_field.vue'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { useI18n } from '~/lib/i18n'

defineProps<{
  tokens: { id: string; name: string | null; createdAt: string; lastUsedAt: string | null }[]
  mcpUrl: string
  apiUrl: string
}>()

const page = usePage()
const { t, date } = useI18n()
const { copy } = useClipboard({ legacy: true })
const copyText = async (value: string) => {
  await copy(value)
  toast.success(t('tokens.copied'))
}
</script>

<template>
  <AppLayout>
    <Head :title="t('tokens.title')" />
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('tokens.title') }}</h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('tokens.lead') }}</p>

    <Alert v-if="page.flash.token" class="mt-6">
      <AlertTitle>{{ t('tokens.created') }}</AlertTitle>
      <AlertDescription class="flex w-full items-center gap-2">
        <code
          dir="ltr"
          class="bg-muted min-w-0 flex-1 truncate rounded px-2 py-1 font-mono text-xs"
          >{{ page.flash.token }}</code
        >
        <Button size="sm" variant="outline" @click="copyText(page.flash.token)"
          ><Copy />{{ t('tokens.copy') }}</Button
        >
      </AlertDescription>
    </Alert>

    <Form
      v-slot="{ processing, errors }"
      route="tokens.store"
      reset-on-success
      class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div class="flex-1">
        <FormField
          name="name"
          :label="t('tokens.name')"
          :placeholder="t('tokens.namePlaceholder')"
          :error="errors.name"
        />
      </div>
      <Button type="submit" class="h-11" :disabled="processing">{{ t('tokens.create') }}</Button>
    </Form>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <p v-if="tokens.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('tokens.empty') }}
        </p>
        <ul v-else class="divide-y">
          <li
            v-for="token in tokens"
            :key="token.id"
            class="flex items-center justify-between gap-4 px-6 py-4"
          >
            <div class="min-w-0">
              <p class="truncate font-medium">{{ token.name }}</p>
              <p class="text-muted-foreground text-xs">
                {{ t('tokens.lastUsed') }}:
                {{ token.lastUsedAt ? date(token.lastUsedAt) : t('tokens.never') }}
              </p>
            </div>
            <Form route="tokens.destroy" :params="{ id: token.id }" v-slot="{ processing, submit }">
              <ConfirmDialog
                :title="t('tokens.revokeTitle', { name: token.name ?? '' })"
                :description="t('tokens.revokeText')"
                :action="t('tokens.revoke')"
                @confirm="submit()"
                ><Button type="button" variant="ghost" size="sm" :disabled="processing">
                  <Trash2 />{{ t('tokens.revoke') }}
                </Button></ConfirmDialog
              >
            </Form>
          </li>
        </ul>
      </CardContent>
    </Card>

    <Card class="mt-6">
      <CardHeader>
        <CardTitle>{{ t('tokens.connect') }}</CardTitle>
        <CardDescription>{{ t('tokens.connectLead') }}</CardDescription>
      </CardHeader>
      <CardContent class="grid gap-3">
        <div v-for="url in [mcpUrl, apiUrl]" :key="url" class="flex items-center gap-2">
          <code
            dir="ltr"
            class="bg-muted min-w-0 flex-1 truncate rounded px-2 py-1.5 font-mono text-xs"
            >{{ url }}</code
          >
          <Button
            size="icon-sm"
            variant="outline"
            :aria-label="t('tokens.copy')"
            @click="copyText(url)"
            ><Copy
          /></Button>
        </div>
        <code dir="ltr" class="bg-muted rounded px-2 py-1.5 font-mono text-xs"
          >Authorization: Bearer app_…</code
        >
      </CardContent>
    </Card>
  </AppLayout>
</template>
