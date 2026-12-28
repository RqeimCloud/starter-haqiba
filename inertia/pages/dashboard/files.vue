<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import { Download, FileText, Trash2 } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import ConfirmDialog from '~/components/confirm_dialog.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'

defineProps<{
  used: number
  quota: number
  files: { id: number; name: string; size: number; createdAt: string | null }[]
}>()

const { t, date, locale } = useI18n()

const size = (bytes: number) =>
  new Intl.NumberFormat(locale.value === 'ar' ? 'ar-SA-u-nu-latn' : 'en', {
    style: 'unit',
    unit: bytes < 1024 * 1024 ? 'kilobyte' : 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes < 1024 * 1024 ? bytes / 1024 : bytes / (1024 * 1024))
</script>

<template>
  <AppLayout>
    <Head :title="t('files.title')" />
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('files.title') }}</h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('files.lead') }}</p>

    <div class="mt-4 grid max-w-sm gap-1.5">
      <div class="text-muted-foreground flex justify-between text-xs">
        <span>{{ t('files.storage') }}</span>
        <span>{{ t('files.used', { used: size(used), quota: size(quota) }) }}</span>
      </div>
      <div
        class="bg-muted h-1.5 overflow-hidden rounded-full"
        role="progressbar"
        :aria-label="t('files.storage')"
        :aria-valuenow="Math.round((used / quota) * 100)"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          :class="['h-full rounded-full', used / quota > 0.9 ? 'bg-destructive' : 'bg-primary']"
          :style="{ inlineSize: `${Math.min(100, (used / quota) * 100)}%` }"
        />
      </div>
    </div>

    <Form
      v-slot="{ processing, errors, progress }"
      route="files.store"
      reset-on-success
      class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end"
    >
      <div class="grid flex-1 gap-2">
        <Label for="file">{{ t('files.choose') }}</Label>
        <Input
          id="file"
          name="file"
          type="file"
          required
          class="h-11"
          :aria-invalid="errors.file ? 'true' : undefined"
          aria-describedby="file-hint"
        />
        <p v-if="errors.file" class="text-destructive text-sm">{{ errors.file }}</p>
        <p v-else id="file-hint" class="text-muted-foreground text-xs">{{ t('files.limits') }}</p>
      </div>
      <Button type="submit" class="h-11" :disabled="processing" :aria-busy="processing">
        {{ processing && progress ? `${progress.percentage}%` : t('files.upload') }}
      </Button>
    </Form>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <p v-if="files.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('files.empty') }}
        </p>
        <ul v-else class="divide-y">
          <li
            v-for="file in files"
            :key="file.id"
            class="flex items-center justify-between gap-3 px-4 py-3 sm:px-6"
          >
            <div class="flex min-w-0 items-center gap-3">
              <FileText class="text-muted-foreground size-5 shrink-0" />
              <div class="min-w-0">
                <p class="truncate font-medium" dir="auto">{{ file.name }}</p>
                <p class="text-muted-foreground text-xs">
                  {{ size(file.size) }} · {{ date(file.createdAt) }}
                </p>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-1">
              <!-- A plain link: a download is not an Inertia visit. -->
              <a
                :href="urlFor('files.show', { id: file.id })"
                :class="buttonVariants({ variant: 'ghost', size: 'icon' })"
                :aria-label="`${t('files.download')} ${file.name}`"
                ><Download
              /></a>
              <Form route="files.destroy" :params="{ id: file.id }" v-slot="{ processing, submit }">
                <ConfirmDialog
                  :title="t('files.deleteTitle', { name: file.name })"
                  :description="t('files.deleteText')"
                  :action="t('files.delete')"
                  @confirm="submit()"
                  ><Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    :disabled="processing"
                    :aria-label="`${t('files.delete')} ${file.name}`"
                    ><Trash2 /></Button
                ></ConfirmDialog>
              </Form>
            </div>
          </li>
        </ul>
      </CardContent>
    </Card>
  </AppLayout>
</template>
