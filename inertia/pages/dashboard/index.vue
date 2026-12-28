<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import { Trash2 } from '@lucide/vue'
import { AnimatePresence, motion } from 'motion-v'
import AppLayout from '~/layouts/app.vue'
import ConfirmDialog from '~/components/confirm_dialog.vue'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Card, CardContent } from '~/components/ui/card'
import { useI18n } from '~/lib/i18n'

defineProps<{ notes: { id: number; body: string; createdAt: string | null }[] }>()

const page = usePage()
const { t, date } = useI18n()
</script>

<template>
  <AppLayout>
    <Head :title="t('dashboard.title')" />
    <h1 class="text-2xl font-semibold tracking-tight">
      {{
        t('dashboard.greeting', { name: page.props.user?.fullName ?? page.props.user?.email ?? '' })
      }}
    </h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('dashboard.notesLead') }}</p>

    <Form
      v-slot="{ processing, errors }"
      route="dashboard.store"
      reset-on-success
      class="mt-8 flex flex-col gap-2 sm:flex-row sm:items-start"
    >
      <div class="grid flex-1 gap-1">
        <Input
          name="body"
          maxlength="500"
          required
          :placeholder="t('dashboard.notePlaceholder')"
          :aria-label="t('dashboard.notePlaceholder')"
          :aria-invalid="errors.body ? 'true' : undefined"
          class="h-11"
        />
        <p v-if="errors.body" class="text-destructive text-sm">{{ errors.body }}</p>
      </div>
      <Button type="submit" class="h-11" :disabled="processing">{{ t('dashboard.add') }}</Button>
    </Form>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <p v-if="notes.length === 0" class="text-muted-foreground p-6 text-center">
          {{ t('dashboard.empty') }}
        </p>
        <ul v-else class="divide-y">
          <AnimatePresence :initial="false">
            <motion.li
              v-for="note in notes"
              :key="note.id"
              layout
              :initial="{ opacity: 0, y: -6 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0 }"
              class="flex items-start justify-between gap-4 px-6 py-4"
            >
              <div class="min-w-0">
                <p class="break-words">{{ note.body }}</p>
                <p class="text-muted-foreground mt-1 text-xs">{{ date(note.createdAt) }}</p>
              </div>
              <Form
                route="dashboard.destroy"
                :params="{ id: note.id }"
                v-slot="{ processing, submit }"
              >
                <ConfirmDialog
                  :title="t('dashboard.deleteTitle')"
                  :description="t('dashboard.deleteText')"
                  :action="t('dashboard.delete')"
                  @confirm="submit()"
                  ><Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    :disabled="processing"
                    :aria-label="t('dashboard.delete')"
                  >
                    <Trash2 /> </Button
                ></ConfirmDialog>
              </Form>
            </motion.li>
          </AnimatePresence>
        </ul>
      </CardContent>
    </Card>
  </AppLayout>
</template>
