<script setup lang="ts">
import { ref } from 'vue'
import { Head, router } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import { ArrowDown, ArrowUp, ListChecks, Pencil, Trash2 } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import ConfirmDialog from '~/components/confirm_dialog.vue'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { urlFor } from '~/client'
import { iconOf, type ReasonItem, reasonIcons, signed, fieldError } from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

const props = defineProps<{ reasons: ReasonItem[] }>()
const { t } = useI18n()
const editing = ref<number | null>(null)
const COLORS = ['#0F766E', '#2563EB', '#7C3AED', '#CA8A04', '#DC2626', '#0891B2', '#DB2777']

function move(index: number, by: -1 | 1) {
  const ids = props.reasons.map((reason) => reason.id)
  const [moved] = ids.splice(index, 1)
  ids.splice(index + by, 0, moved!)
  router.post(urlFor('reasons.order'), { ids }, { preserveScroll: true })
}

function remove(reason: ReasonItem) {
  router.delete(urlFor('reasons.destroy', { id: reason.id }), { preserveScroll: true })
}
</script>

<template>
  <AppLayout>
    <Head :title="t('reasons.title')" />
    <h1 class="flex items-center gap-2 text-2xl font-semibold tracking-tight">
      <ListChecks class="text-primary size-6" aria-hidden="true" />{{ t('reasons.title') }}
    </h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('reasons.lead') }}</p>

    <Card class="mt-6 py-0">
      <CardContent class="px-0">
        <p v-if="reasons.length === 0" class="text-muted-foreground p-8 text-center">
          {{ t('reasons.empty') }}
        </p>
        <ul class="divide-y">
          <li v-for="(reason, index) in reasons" :key="reason.id" class="px-4 py-3">
            <div v-if="editing !== reason.id" class="flex items-center gap-3">
              <component
                :is="iconOf(reason.icon)"
                class="size-5 shrink-0"
                :style="{ color: reason.color ?? undefined }"
                aria-hidden="true"
              />
              <span class="min-w-0 flex-1 truncate font-medium">{{ reason.label }}</span>
              <span
                dir="ltr"
                :class="[
                  'font-semibold tabular-nums',
                  reason.delta > 0 ? 'text-success' : 'text-destructive',
                ]"
                >{{ signed(reason.delta) }}</span
              >
              <Button
                variant="ghost"
                size="icon-sm"
                :disabled="index === 0"
                :aria-label="t('reasons.up')"
                @click="move(index, -1)"
              >
                <ArrowUp />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                :disabled="index === reasons.length - 1"
                :aria-label="t('reasons.down')"
                @click="move(index, 1)"
              >
                <ArrowDown />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                :aria-label="t('reasons.edit')"
                @click="editing = reason.id"
              >
                <Pencil />
              </Button>
              <ConfirmDialog
                :title="t('reasons.deleteTitle', { label: reason.label })"
                :description="t('reasons.deleteText')"
                :action="t('reasons.delete')"
                @confirm="remove(reason)"
              >
                <Button variant="ghost" size="icon-sm" :aria-label="t('reasons.delete')">
                  <Trash2 />
                </Button>
              </ConfirmDialog>
            </div>
            <Form
              v-else
              route="reasons.update"
              :params="{ id: reason.id }"
              :options="{ preserveScroll: true }"
              @success="editing = null"
              v-slot="{ processing, errors }"
            >
              <fieldset class="grid gap-3">
                <legend class="sr-only">{{ t('reasons.edit') }}</legend>
                <div class="grid gap-3 sm:grid-cols-[1fr_8rem]">
                  <Input
                    name="label"
                    :default-value="reason.label"
                    required
                    maxlength="80"
                    :aria-label="t('reasons.label')"
                    class="h-10"
                  />
                  <Input
                    name="delta"
                    type="number"
                    min="-100"
                    max="100"
                    :default-value="String(reason.delta)"
                    required
                    dir="ltr"
                    :aria-label="t('reasons.delta')"
                    class="h-10"
                  />
                </div>
                <p v-if="fieldError(errors, 'delta')" class="text-destructive text-sm">
                  {{ fieldError(errors, 'delta') }}
                </p>
                <div class="flex flex-wrap gap-2" role="radiogroup" :aria-label="t('reasons.icon')">
                  <label
                    v-for="(icon, name) in reasonIcons"
                    :key="name"
                    class="has-checked:border-primary has-checked:bg-primary/10 grid size-10 cursor-pointer place-items-center rounded-lg border"
                  >
                    <!-- conventions-ok: the label around it is the control. -->
                    <input
                      type="radio"
                      name="icon"
                      :value="name"
                      :checked="(reason.icon ?? 'star') === name"
                      class="sr-only"
                    />
                    <component :is="icon" class="size-5" />
                    <span class="sr-only">{{ name }}</span>
                  </label>
                </div>
                <div
                  class="flex flex-wrap gap-2"
                  role="radiogroup"
                  :aria-label="t('reasons.color')"
                >
                  <label
                    v-for="color in COLORS"
                    :key="color"
                    class="has-checked:ring-primary grid size-8 cursor-pointer place-items-center rounded-full ring-2 ring-transparent ring-offset-2"
                    :style="{ backgroundColor: color }"
                  >
                    <!-- conventions-ok: the label around it is the control. -->
                    <input
                      type="radio"
                      name="color"
                      :value="color"
                      :checked="reason.color === color"
                      class="sr-only"
                    />
                    <span class="sr-only">{{ color }}</span>
                  </label>
                </div>
                <div class="flex gap-2">
                  <Button type="submit" :disabled="processing">{{ t('reasons.save') }}</Button>
                  <Button type="button" variant="ghost" @click="editing = null">
                    {{ t('reasons.cancel') }}
                  </Button>
                </div>
              </fieldset>
            </Form>
          </li>
        </ul>
      </CardContent>
    </Card>

    <Card class="mt-6">
      <CardContent>
        <h2 class="font-semibold">{{ t('reasons.new') }}</h2>
        <Form
          route="reasons.store"
          reset-on-success
          :options="{ preserveScroll: true }"
          class="mt-3 grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end"
          v-slot="{ processing, errors }"
        >
          <div class="grid gap-1.5">
            <Label for="reason-label">{{ t('reasons.label') }}</Label>
            <Input id="reason-label" name="label" required maxlength="80" class="h-10" />
            <p v-if="fieldError(errors, 'label')" class="text-destructive text-sm">
              {{ fieldError(errors, 'label') }}
            </p>
          </div>
          <div class="grid gap-1.5">
            <Label for="reason-delta">{{ t('reasons.delta') }}</Label>
            <Input
              id="reason-delta"
              name="delta"
              type="number"
              min="-100"
              max="100"
              default-value="1"
              required
              dir="ltr"
              class="h-10"
            />
          </div>
          <Button type="submit" class="h-10" :disabled="processing">{{ t('reasons.add') }}</Button>
        </Form>
      </CardContent>
    </Card>
  </AppLayout>
</template>
