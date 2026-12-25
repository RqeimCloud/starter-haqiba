<script setup lang="ts">
import { computed, ref } from 'vue'
import { Head, router } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import { History, Pencil, Plus, Printer, Search, Trash2, Users, X } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import AwardList from '~/components/award_list.vue'
import StudentAvatar from '~/components/student_avatar.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { urlFor } from '~/client'
import { type Award, type ClassItem, type StudentItem, fieldError } from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

const props = defineProps<{
  classId: number | null
  q: string
  classes: ClassItem[]
  students: { items: StudentItem[]; page: number; hasMore: boolean }
  history: Award[] | null
  studentId: number | null
}>()

const { t } = useI18n()
const search = ref(props.q)
const selected = ref<number[]>([])
const editing = ref<number | null>(null)
const historyOf = computed(() => props.students.items.find((item) => item.id === props.studentId))

const filters = (extra: Record<string, string | number> = {}) => ({
  ...(props.classId ? { classId: props.classId } : {}),
  ...(props.q ? { q: props.q } : {}),
  ...extra,
})

function show(classId: number | null) {
  selected.value = []
  router.get(urlFor('students.index'), classId ? { classId } : {})
}

function find() {
  router.get(urlFor('students.index'), {
    ...(props.classId ? { classId: props.classId } : {}),
    ...(search.value ? { q: search.value } : {}),
  })
}

function deleteSelected() {
  if (!window.confirm(t('students.deleteConfirm', { count: selected.value.length }))) return
  router.post(
    urlFor('students.destroy'),
    { ids: selected.value },
    { preserveScroll: true, onSuccess: () => (selected.value = []) }
  )
}

const cardsLink = computed(() =>
  selected.value.length
    ? urlFor('students.cards', {}, { qs: { ids: selected.value } })
    : urlFor('students.cards', {}, { qs: props.classId ? { classId: props.classId } : {} })
)
</script>

<template>
  <AppLayout>
    <Head :title="t('students.title')" />
    <h1 class="flex items-center gap-2 text-2xl font-semibold tracking-tight">
      <Users class="text-primary size-6" aria-hidden="true" />{{ t('students.title') }}
    </h1>
    <p class="text-muted-foreground mt-1 max-w-prose">{{ t('students.lead') }}</p>

    <nav class="mt-6 flex flex-wrap gap-2" :aria-label="t('students.class')">
      <button
        type="button"
        :class="buttonVariants({ variant: classId ? 'outline' : 'default', size: 'sm' })"
        :aria-pressed="!classId"
        @click="show(null)"
      >
        {{ t('students.allClasses') }}
      </button>
      <button
        v-for="item in classes"
        :key="item.id"
        type="button"
        :class="
          buttonVariants({ variant: classId === item.id ? 'default' : 'outline', size: 'sm' })
        "
        :aria-pressed="classId === item.id"
        @click="show(item.id)"
      >
        <span class="size-2 rounded-full" :style="{ backgroundColor: item.color ?? undefined }" />
        {{ item.name }}
        <span class="opacity-70 tabular-nums">{{ item.students }}</span>
      </button>
    </nav>

    <div class="mt-4 grid gap-3 md:grid-cols-3">
      <details class="bg-card group rounded-xl border p-4">
        <summary class="flex cursor-pointer items-center gap-2 font-medium">
          <Plus class="size-4" />{{ t('students.newClass') }}
        </summary>
        <Form
          route="students.store_class"
          reset-on-success
          class="mt-3 grid gap-2"
          v-slot="{ processing }"
        >
          <Label for="class-name">{{ t('students.className') }}</Label>
          <Input id="class-name" name="name" required maxlength="120" class="h-10" />
          <Label for="class-grade">{{ t('students.grade') }}</Label>
          <Input id="class-grade" name="grade" maxlength="60" class="h-10" />
          <Button type="submit" :disabled="processing">{{ t('students.createClass') }}</Button>
        </Form>
      </details>

      <details
        v-if="classes.length"
        class="bg-card rounded-xl border p-4"
        :open="classes.length > 0 && students.items.length === 0"
      >
        <summary class="flex cursor-pointer items-center gap-2 font-medium">
          <Plus class="size-4" />{{ t('students.newStudent') }}
        </summary>
        <Form
          route="students.store"
          reset-on-success
          class="mt-3 grid gap-2"
          v-slot="{ processing, errors }"
        >
          <Label for="student-name">{{ t('students.fullName') }}</Label>
          <Input id="student-name" name="fullName" required maxlength="160" class="h-10" />
          <p v-if="fieldError(errors, 'fullName')" class="text-destructive text-sm">
            {{ fieldError(errors, 'fullName') }}
          </p>
          <Label for="student-no">{{ t('students.studentNo') }}</Label>
          <Input id="student-no" name="studentNo" maxlength="40" dir="ltr" class="h-10" />
          <Label for="student-class">{{ t('students.class') }}</Label>
          <select
            id="student-class"
            name="classId"
            required
            class="border-input bg-background h-10 rounded-md border px-3"
          >
            <option
              v-for="item in classes"
              :key="item.id"
              :value="item.id"
              :selected="item.id === classId"
            >
              {{ item.name }}
            </option>
          </select>
          <Button type="submit" :disabled="processing">{{ t('students.add') }}</Button>
        </Form>
      </details>

      <details v-if="classes.length" class="bg-card rounded-xl border p-4">
        <summary class="flex cursor-pointer items-center gap-2 font-medium">
          <Plus class="size-4" />{{ t('students.import') }}
        </summary>
        <Form
          route="students.import"
          :params="{ classId: classId ?? classes[0].id }"
          reset-on-success
          class="mt-3 grid gap-2"
          v-slot="{ processing }"
        >
          <p class="text-muted-foreground text-sm">{{ t('students.importLead') }}</p>
          <textarea
            name="text"
            required
            rows="5"
            :aria-label="t('students.import')"
            class="border-input bg-background rounded-md border p-3"
          />
          <p class="text-muted-foreground text-xs">
            {{ t('students.class') }}:
            {{ (classes.find((item) => item.id === classId) ?? classes[0]).name }}
          </p>
          <Button type="submit" :disabled="processing">{{ t('students.importSubmit') }}</Button>
        </Form>
      </details>
    </div>

    <p v-if="classes.length === 0" class="text-muted-foreground mt-8 text-center">
      {{ t('students.emptyClasses') }}
    </p>

    <template v-else>
      <div class="mt-6 flex flex-wrap items-center gap-2">
        <form class="flex flex-1 gap-2" role="search" @submit.prevent="find">
          <Input
            v-model="search"
            type="search"
            :placeholder="t('students.search')"
            :aria-label="t('students.search')"
            class="h-10 max-w-sm"
          />
          <Button type="submit" variant="outline" size="icon-lg" :aria-label="t('students.search')">
            <Search />
          </Button>
        </form>
        <a :href="cardsLink" :class="buttonVariants({ variant: 'outline' })">
          <Printer />{{ selected.length ? t('students.printSelected') : t('students.printClass') }}
        </a>
        <Button v-if="selected.length" variant="destructive" @click="deleteSelected">
          <Trash2 />{{ t('students.deleteSelected', { count: selected.length }) }}
        </Button>
      </div>

      <Card class="mt-4 py-0">
        <CardContent class="px-0">
          <p v-if="students.items.length === 0" class="text-muted-foreground p-8 text-center">
            {{ t('students.empty') }}
          </p>
          <ul v-else class="divide-y">
            <li v-for="student in students.items" :key="student.id" class="px-4 py-3">
              <div v-if="editing !== student.id" class="flex items-center gap-3">
                <input
                  v-model="selected"
                  type="checkbox"
                  :value="student.id"
                  class="accent-primary size-4 shrink-0"
                  :aria-label="t('students.select', { name: student.fullName })"
                />
                <StudentAvatar :name="student.fullName" :color="student.avatarColor" />
                <div class="min-w-0 flex-1">
                  <p class="truncate font-medium">{{ student.fullName }}</p>
                  <p class="text-muted-foreground truncate text-xs">
                    {{ student.className }}
                    <span v-if="student.studentNo"> · {{ student.studentNo }}</span>
                    · <bdi dir="ltr" class="font-mono">{{ student.code }}</bdi>
                  </p>
                </div>
                <span class="text-gold-foreground font-bold tabular-nums">{{
                  student.points
                }}</span>
                <Link
                  route="students.index"
                  :qs="filters({ studentId: student.id, page: students.page })"
                  preserve-scroll
                  :class="buttonVariants({ variant: 'ghost', size: 'icon-sm' })"
                >
                  <History /><span class="sr-only">{{
                    t('students.history', { name: student.fullName })
                  }}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="t('students.edit')"
                  @click="editing = student.id"
                >
                  <Pencil />
                </Button>
              </div>
              <Form
                v-else
                route="students.update"
                :params="{ id: student.id }"
                :options="{ preserveScroll: true }"
                @success="editing = null"
                class="grid gap-2 sm:grid-cols-[1fr_10rem_10rem_auto_auto] sm:items-end"
                v-slot="{ processing }"
              >
                <Input
                  name="fullName"
                  :default-value="student.fullName"
                  required
                  maxlength="160"
                  :aria-label="t('students.fullName')"
                  class="h-10"
                />
                <Input
                  name="studentNo"
                  :default-value="student.studentNo ?? ''"
                  maxlength="40"
                  dir="ltr"
                  :aria-label="t('students.studentNo')"
                  class="h-10"
                />
                <select
                  name="classId"
                  :aria-label="t('students.class')"
                  class="border-input bg-background h-10 rounded-md border px-3"
                >
                  <option
                    v-for="item in classes"
                    :key="item.id"
                    :value="item.id"
                    :selected="item.id === student.classId"
                  >
                    {{ item.name }}
                  </option>
                </select>
                <Button type="submit" :disabled="processing">{{ t('students.save') }}</Button>
                <Button type="button" variant="ghost" @click="editing = null">
                  {{ t('students.cancel') }}
                </Button>
              </Form>
            </li>
          </ul>
        </CardContent>
      </Card>

      <div v-if="students.page > 1 || students.hasMore" class="mt-4 flex justify-between">
        <Link
          v-if="students.page > 1"
          route="students.index"
          :qs="filters({ page: students.page - 1 })"
          :class="buttonVariants({ variant: 'outline' })"
          >{{ t('students.previous') }}</Link
        >
        <span v-else />
        <Link
          v-if="students.hasMore"
          route="students.index"
          :qs="filters({ page: students.page + 1 })"
          :class="buttonVariants({ variant: 'outline' })"
          >{{ t('students.next') }}</Link
        >
      </div>

      <Card v-if="history && historyOf" class="mt-6">
        <CardContent>
          <div class="flex items-center justify-between">
            <h2 class="font-semibold">{{ t('students.history', { name: historyOf.fullName }) }}</h2>
            <Link
              route="students.index"
              :qs="filters({ page: students.page })"
              preserve-scroll
              :class="buttonVariants({ variant: 'ghost', size: 'icon-sm' })"
            >
              <X /><span class="sr-only">{{ t('students.cancel') }}</span>
            </Link>
          </div>
          <p v-if="history.length === 0" class="text-muted-foreground py-4 text-sm">
            {{ t('students.noHistory') }}
          </p>
          <AwardList v-else :awards="history" undo />
        </CardContent>
      </Card>
    </template>
  </AppLayout>
</template>
