<script setup lang="ts">
import { computed, ref } from 'vue'
import { Head, router, usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { Medal, ScanLine, Sparkles, TrendingDown, TrendingUp, Trophy, Users } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import AwardList from '~/components/award_list.vue'
import StudentAvatar from '~/components/student_avatar.vue'
import { buttonVariants } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { urlFor } from '~/client'
import type { Award, ClassItem } from '~/lib/classroom'
import { useI18n } from '~/lib/i18n'

const props = defineProps<{
  classId: number | null
  classes: ClassItem[]
  overview: {
    from: string
    to: string
    points: number
    students: number
    previous: { points: number; students: number }
    days: { day: string; points: number }[]
    leaders: {
      id: number
      fullName: string
      className: string | null
      avatarColor: string | null
      points: number
    }[]
    recent: Award[]
  }
}>()

const page = usePage()
const { t, locale } = useI18n()
const number = (value: number) =>
  new Intl.NumberFormat(locale.value === 'ar' ? 'ar-SA-u-nu-latn' : 'en').format(value)

const filters = ref({
  classId: props.classId ? String(props.classId) : '',
  from: props.overview.from,
  to: props.overview.to,
})

function apply() {
  const { classId, from, to } = filters.value
  router.get(
    urlFor('dashboard'),
    { ...(classId ? { classId } : {}), from, to },
    {
      preserveScroll: true,
    }
  )
}

const kpis = computed(() => [
  {
    key: 'points',
    label: t('dashboard.points'),
    value: props.overview.points,
    previous: props.overview.previous.points,
    icon: Sparkles,
  },
  {
    key: 'students',
    label: t('dashboard.students'),
    value: props.overview.students,
    previous: props.overview.previous.students,
    icon: Users,
  },
])

/** One bar per day, scaled to the best day; negative days sit at zero. */
const bars = computed(() => {
  const top = Math.max(1, ...props.overview.days.map((day) => day.points))
  return props.overview.days.map((day) => ({
    ...day,
    height: Math.max(2, (Math.max(0, day.points) / top) * 100),
  }))
})

const rankClass = (index: number) =>
  [
    'bg-gold/20 text-gold-foreground',
    'bg-muted text-foreground',
    'bg-accent text-accent-foreground',
  ][index] ?? 'text-muted-foreground'
</script>

<template>
  <AppLayout>
    <Head :title="t('dashboard.title')" />
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="flex items-center gap-2 text-2xl font-semibold tracking-tight">
          <Trophy class="text-gold size-6" aria-hidden="true" />{{ t('dashboard.title') }}
        </h1>
        <p class="text-muted-foreground mt-1">{{ t('dashboard.lead') }}</p>
      </div>
      <Link route="scan.show" :class="buttonVariants({ class: 'h-11 rounded-xl px-5' })">
        <ScanLine />{{ t('dashboard.give') }}
      </Link>
    </div>

    <Card v-if="classes.length === 0" class="bg-accent/40 mt-6 border-dashed">
      <CardContent class="flex flex-wrap items-center justify-between gap-4">
        <p>{{ t('dashboard.welcome', { name: page.props.user?.fullName ?? '' }) }}</p>
        <Link route="students.index" :class="buttonVariants({ variant: 'outline' })">
          {{ t('dashboard.addClass') }}
        </Link>
      </CardContent>
    </Card>

    <form class="mt-6 flex flex-wrap items-end gap-3" @submit.prevent="apply">
      <div class="grid gap-1.5">
        <Label for="board-class">{{ t('dashboard.class') }}</Label>
        <select
          id="board-class"
          v-model="filters.classId"
          class="border-input bg-background h-10 min-w-40 rounded-md border px-3"
        >
          <option value="">{{ t('dashboard.allClasses') }}</option>
          <option v-for="item in classes" :key="item.id" :value="String(item.id)">
            {{ item.name }}
          </option>
        </select>
      </div>
      <div class="grid gap-1.5">
        <Label for="board-from">{{ t('dashboard.from') }}</Label>
        <Input id="board-from" v-model="filters.from" type="date" class="h-10" />
      </div>
      <div class="grid gap-1.5">
        <Label for="board-to">{{ t('dashboard.to') }}</Label>
        <Input id="board-to" v-model="filters.to" type="date" class="h-10" />
      </div>
      <button type="submit" :class="buttonVariants({ variant: 'secondary', class: 'h-10' })">
        {{ t('dashboard.apply') }}
      </button>
    </form>

    <div class="mt-6 grid gap-4 sm:grid-cols-2">
      <Card v-for="kpi in kpis" :key="kpi.key" class="gap-3">
        <CardContent class="grid gap-3">
          <div class="flex items-center justify-between">
            <p class="text-muted-foreground text-sm font-medium">{{ kpi.label }}</p>
            <span class="bg-primary/10 text-primary grid size-9 place-items-center rounded-lg">
              <component :is="kpi.icon" class="size-4" aria-hidden="true" />
            </span>
          </div>
          <p class="text-4xl font-bold tracking-tight tabular-nums">{{ number(kpi.value) }}</p>
          <p class="text-muted-foreground flex items-center gap-1.5 text-xs">
            <TrendingUp v-if="kpi.value >= kpi.previous" class="text-success size-4" />
            <TrendingDown v-else class="text-destructive size-4" />
            {{ t('dashboard.previous', { value: number(kpi.previous) }) }}
          </p>
        </CardContent>
      </Card>
    </div>

    <Card class="mt-4">
      <CardContent>
        <p class="text-sm font-semibold">{{ t('dashboard.perDay') }}</p>
        <div
          class="mt-4 flex h-32 items-end gap-[2px]"
          role="img"
          :aria-label="t('dashboard.perDay')"
          dir="ltr"
        >
          <div
            v-for="bar in bars"
            :key="bar.day"
            class="bg-primary/70 hover:bg-gold min-w-[3px] flex-1 rounded-t-sm transition-colors"
            :style="{ blockSize: `${bar.height}%` }"
            :title="`${bar.day}: ${bar.points}`"
          />
        </div>
      </CardContent>
    </Card>

    <div class="mt-4 grid gap-4 lg:grid-cols-2">
      <Card class="py-0">
        <CardContent class="px-5 py-4">
          <div class="flex items-center justify-between">
            <h2 class="flex items-center gap-2 font-semibold">
              <Medal class="text-gold size-4" aria-hidden="true" />{{ t('dashboard.leaders') }}
            </h2>
            <span class="text-muted-foreground text-xs">{{ t('dashboard.top') }}</span>
          </div>
          <p v-if="overview.leaders.length === 0" class="text-muted-foreground py-10 text-center">
            {{ t('dashboard.emptyLeaders') }}
          </p>
          <ol v-else class="mt-2 divide-y">
            <li
              v-for="(student, index) in overview.leaders"
              :key="student.id"
              class="flex min-h-15 items-center gap-3 py-2.5"
            >
              <span
                :class="[
                  'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold',
                  rankClass(index),
                ]"
              >
                <Medal v-if="index < 3" class="size-4" aria-hidden="true" />
                <span :class="{ 'sr-only': index < 3 }">{{ index + 1 }}</span>
              </span>
              <StudentAvatar :name="student.fullName" :color="student.avatarColor" />
              <div class="min-w-0 flex-1">
                <p class="truncate font-medium">{{ student.fullName }}</p>
                <p v-if="student.className" class="text-muted-foreground truncate text-xs">
                  {{ student.className }}
                </p>
              </div>
              <span
                :class="[
                  'font-bold tabular-nums',
                  index === 0 ? 'text-gold-foreground' : 'text-foreground',
                ]"
                >{{ number(student.points) }}</span
              >
            </li>
          </ol>
        </CardContent>
      </Card>

      <Card class="py-0">
        <CardContent class="px-5 py-4">
          <h2 class="font-semibold">{{ t('dashboard.recent') }}</h2>
          <p v-if="overview.recent.length === 0" class="text-muted-foreground py-10 text-center">
            {{ t('dashboard.emptyRecent') }}
          </p>
          <AwardList v-else :awards="overview.recent" show-student class="mt-2" />
        </CardContent>
      </Card>
    </div>
  </AppLayout>
</template>
