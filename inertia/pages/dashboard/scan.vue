<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Head, router } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import { ScanLine, Search, UserRound } from '@lucide/vue'
import { AnimatePresence, MotionConfig, motion } from 'motion-v'
import AppLayout from '~/layouts/app.vue'
import { NativeSelect } from '~/components/ui/native_select'
import AwardList from '~/components/award_list.vue'
import CardScanner from '~/components/card_scanner.vue'
import StudentAvatar from '~/components/student_avatar.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { urlFor } from '~/client'
import {
  type Award,
  type ClassItem,
  iconOf,
  type ReasonItem,
  signed,
  type StudentItem,
  fieldError,
} from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

const props = defineProps<{
  classId: number | null
  q: string
  missing: boolean
  student: StudentItem | null
  students: StudentItem[]
  classes: ClassItem[]
  reasons: ReasonItem[]
  recent: Award[]
}>()

const { t } = useI18n()
const code = ref('')
const codeInput = ref<InstanceType<typeof Input> | null>(null)
const pickedClass = ref(props.classId ? String(props.classId) : '')
const search = ref(props.q)

/** A USB reader types the code and presses Enter, so the field is ready on every visit. */
onMounted(() => (codeInput.value?.$el as HTMLInputElement | undefined)?.focus())

function open(value: string) {
  const read = value.trim()
  if (read) router.get(urlFor('scan.show'), { code: read })
  code.value = ''
}

function pick() {
  router.get(
    urlFor('scan.show'),
    pickedClass.value
      ? { classId: pickedClass.value, ...(search.value ? { q: search.value } : {}) }
      : {},
    { preserveScroll: true, preserveState: true }
  )
}
</script>

<template>
  <AppLayout>
    <Head :title="t('scan.title')" />
    <MotionConfig reduced-motion="user">
      <h1 class="flex items-center gap-2 text-2xl font-semibold tracking-tight">
        <ScanLine class="text-primary size-6" aria-hidden="true" />{{ t('scan.title') }}
      </h1>
      <p class="text-muted-foreground mt-1 max-w-prose">{{ t('scan.lead') }}</p>

      <div class="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
        <div class="grid content-start gap-6">
          <form class="grid gap-2" @submit.prevent="open(code)">
            <Label for="card-code">{{ t('scan.code') }}</Label>
            <div class="flex gap-2">
              <Input
                id="card-code"
                ref="codeInput"
                v-model="code"
                dir="ltr"
                autocomplete="off"
                :placeholder="t('scan.codeHint')"
                class="h-12 font-mono tracking-widest uppercase"
              />
              <Button type="submit" class="h-12 px-5">{{ t('scan.open') }}</Button>
            </div>
            <p v-if="missing" role="alert" class="text-destructive text-sm">
              {{ t('scan.missing') }}
            </p>
          </form>

          <CardScanner @read="open" />

          <AnimatePresence mode="wait">
            <motion.div
              v-if="student"
              :key="student.id"
              :initial="{ opacity: 0, y: 12 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0 }"
            >
              <Card class="border-primary/30 overflow-hidden py-0">
                <div class="bg-primary text-primary-foreground flex items-center gap-4 px-5 py-4">
                  <StudentAvatar :name="student.fullName" :color="student.avatarColor" size="lg" />
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-lg font-semibold">{{ student.fullName }}</p>
                    <p class="truncate text-sm opacity-80">{{ student.className }}</p>
                  </div>
                  <div class="text-end">
                    <p class="text-xs opacity-80">{{ t('scan.total') }}</p>
                    <motion.p
                      :key="student.points"
                      :initial="{ scale: 1.25 }"
                      :animate="{ scale: 1 }"
                      class="text-gold text-3xl font-bold tabular-nums"
                    >
                      {{ student.points }}
                    </motion.p>
                  </div>
                </div>
                <CardContent class="grid gap-4 py-5">
                  <p class="text-sm font-semibold">{{ t('scan.chooseReason') }}</p>
                  <p v-if="reasons.length === 0" class="text-muted-foreground text-sm">
                    {{ t('scan.noReasons') }}
                    <Link route="reasons.index" class="text-primary underline">{{
                      t('nav.reasons')
                    }}</Link>
                  </p>
                  <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <Form
                      v-for="reason in reasons"
                      :key="reason.id"
                      route="scan.award"
                      :params="{ studentId: student.id }"
                      :options="{ preserveScroll: true }"
                      v-slot="{ processing }"
                    >
                      <input type="hidden" name="reasonId" :value="reason.id" />
                      <!-- conventions-ok: a reward tile, not a button of the kit. -->
                      <button
                        type="submit"
                        :disabled="processing"
                        class="hover:border-primary/50 active:bg-accent flex min-h-20 w-full flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-center transition-colors disabled:opacity-60"
                      >
                        <component
                          :is="iconOf(reason.icon)"
                          class="size-5"
                          :style="{ color: reason.color ?? undefined }"
                          aria-hidden="true"
                        />
                        <span class="text-sm leading-tight font-medium">{{ reason.label }}</span>
                        <span
                          dir="ltr"
                          :class="[
                            'text-xs font-semibold tabular-nums',
                            reason.delta > 0 ? 'text-success' : 'text-destructive',
                          ]"
                          >{{ signed(reason.delta) }}</span
                        >
                      </button>
                    </Form>
                  </div>
                  <Form
                    route="scan.award"
                    :params="{ studentId: student.id }"
                    :options="{ preserveScroll: true }"
                    reset-on-success
                    class="flex items-end gap-2"
                    v-slot="{ processing, errors }"
                  >
                    <div class="grid flex-1 gap-1.5">
                      <Label for="custom-delta">{{ t('scan.customLabel') }}</Label>
                      <Input
                        id="custom-delta"
                        name="delta"
                        type="number"
                        min="-100"
                        max="100"
                        step="1"
                        required
                        dir="ltr"
                        class="h-10"
                        :aria-invalid="fieldError(errors, 'delta') ? 'true' : undefined"
                      />
                    </div>
                    <Button type="submit" variant="secondary" class="h-10" :disabled="processing">
                      {{ t('scan.give') }}
                    </Button>
                  </Form>
                  <Link
                    route="scan.show"
                    :class="buttonVariants({ variant: 'ghost', class: 'justify-self-start' })"
                  >
                    <UserRound />{{ t('scan.change') }}
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          <section class="grid gap-3">
            <h2 class="font-semibold">{{ t('scan.pick') }}</h2>
            <form class="flex flex-wrap items-end gap-2" @submit.prevent="pick">
              <div class="grid gap-1.5">
                <Label for="pick-class">{{ t('students.class') }}</Label>
                <NativeSelect
                  id="pick-class"
                  v-model="pickedClass"
                  class="h-10 min-w-40"
                  @change="pick"
                >
                  <option value="">{{ t('scan.chooseClass') }}</option>
                  <option v-for="item in classes" :key="item.id" :value="String(item.id)">
                    {{ item.name }}
                  </option>
                </NativeSelect>
              </div>
              <div v-if="pickedClass" class="grid flex-1 gap-1.5">
                <Label for="pick-search">{{ t('scan.search') }}</Label>
                <div class="flex gap-2">
                  <Input id="pick-search" v-model="search" type="search" class="h-10" />
                  <Button
                    type="submit"
                    variant="outline"
                    size="icon-lg"
                    :aria-label="t('scan.search')"
                  >
                    <Search />
                  </Button>
                </div>
              </div>
            </form>
            <p v-if="classId && students.length === 0" class="text-muted-foreground text-sm">
              {{ t('scan.noStudents') }}
            </p>
            <ul v-else class="grid gap-2 sm:grid-cols-2">
              <li v-for="item in students" :key="item.id">
                <Link
                  route="scan.show"
                  :qs="{ classId: item.classId, studentId: item.id, ...(q ? { q } : {}) }"
                  preserve-scroll
                  :class="[
                    'hover:bg-accent flex items-center gap-3 rounded-xl border p-2.5 transition-colors',
                    student?.id === item.id && 'border-primary bg-primary/5',
                  ]"
                >
                  <StudentAvatar :name="item.fullName" :color="item.avatarColor" />
                  <span class="min-w-0 flex-1 truncate font-medium">{{ item.fullName }}</span>
                  <span class="text-muted-foreground text-sm tabular-nums">{{ item.points }}</span>
                </Link>
              </li>
            </ul>
          </section>
        </div>

        <aside>
          <Card class="py-0">
            <CardContent class="px-5 py-4">
              <h2 class="font-semibold">{{ t('scan.recent') }}</h2>
              <p v-if="recent.length === 0" class="text-muted-foreground py-6 text-center text-sm">
                {{ t('dashboard.emptyRecent') }}
              </p>
              <AwardList v-else :awards="recent" show-student undo class="mt-2" />
            </CardContent>
          </Card>
        </aside>
      </div>
    </MotionConfig>
  </AppLayout>
</template>
