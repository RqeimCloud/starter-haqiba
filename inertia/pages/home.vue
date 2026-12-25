<script setup lang="ts">
import { Head, usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { MotionConfig, motion } from 'motion-v'
import {
  ArrowRight,
  BookOpen,
  Code2,
  Hand,
  ListChecks,
  Printer,
  ScanLine,
  Star,
  Trophy,
} from '@lucide/vue'
import SiteLayout from '~/layouts/site.vue'
import { Badge } from '~/components/ui/badge'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const page = usePage()
const { t } = useI18n()

const features = [
  { icon: ScanLine, key: 'scan' },
  { icon: ListChecks, key: 'reasons' },
  { icon: Trophy, key: 'board' },
  { icon: Printer, key: 'cards' },
]
const steps = ['one', 'two', 'three']
const previewReasons = [
  { icon: Hand, key: 'reason1', delta: '+1' },
  { icon: BookOpen, key: 'reason2', delta: '+2' },
  { icon: Star, key: 'reason3', delta: '+2' },
]

/** Sections rise into view once; MotionConfig turns this off for reduced-motion users. */
const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  inViewOptions: { once: true, margin: '-80px' },
  transition: { duration: 0.5, ease: 'easeOut' },
} as const
</script>

<template>
  <SiteLayout>
    <Head :title="t('meta.title')" />
    <MotionConfig reduced-motion="user">
      <!-- Hero -->
      <section
        class="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-12 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_1fr]"
      >
        <motion.div v-bind="reveal" class="text-center lg:text-start">
          <Badge variant="outline" class="bg-background gap-2 rounded-full px-3 py-1">
            <span class="bg-gold size-1.5 rounded-full" aria-hidden="true" />
            {{ t('landing.badge') }}
          </Badge>
          <h1 class="mt-6 text-4xl leading-tight font-bold tracking-tight text-balance sm:text-6xl">
            {{ t('landing.title') }}
          </h1>
          <p class="text-muted-foreground mt-5 max-w-xl text-lg text-pretty max-lg:mx-auto">
            {{ t('landing.lead') }}
          </p>
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Link
              :route="page.props.user ? 'dashboard' : 'new_account.create'"
              :class="buttonVariants({ size: 'lg', class: 'h-12 rounded-[14px] px-6' })"
            >
              {{ page.props.user ? t('landing.open') : t('landing.start') }}
              <ArrowRight class="rtl:-scale-x-100" />
            </Link>
            <a
              href="#features"
              :class="
                buttonVariants({ variant: 'outline', size: 'lg', class: 'h-12 rounded-[14px]' })
              "
            >
              {{ t('landing.more') }}
            </a>
          </div>
        </motion.div>

        <!-- A student opened by their card, and the reasons one tap away. -->
        <motion.div
          :initial="{ opacity: 0, y: 32, rotate: -1.5 }"
          :animate="{ opacity: 1, y: 0, rotate: 0 }"
          :transition="{ duration: 0.7, delay: 0.15, ease: 'easeOut' }"
          class="bg-card mx-auto w-full max-w-sm overflow-hidden rounded-3xl border shadow-2xl shadow-black/10"
          aria-hidden="true"
        >
          <div class="bg-primary text-primary-foreground flex items-center gap-4 p-5">
            <span
              class="grid size-14 place-items-center rounded-full bg-[#7C3AED] text-xl font-semibold text-white"
              >{{ t('landing.preview.student').charAt(0) }}</span
            >
            <div class="flex-1">
              <p class="text-lg font-semibold">{{ t('landing.preview.student') }}</p>
              <p class="text-sm opacity-80">{{ t('landing.preview.class') }}</p>
            </div>
            <motion.p
              :initial="{ scale: 1.4 }"
              :animate="{ scale: 1 }"
              :transition="{ delay: 1.1, type: 'spring' }"
              class="text-gold text-4xl font-bold tabular-nums"
            >
              42
            </motion.p>
          </div>
          <div class="grid grid-cols-3 gap-2 p-4">
            <motion.div
              v-for="(reason, index) in previewReasons"
              :key="reason.key"
              :initial="{ opacity: 0, y: 10 }"
              :animate="{ opacity: 1, y: 0 }"
              :transition="{ delay: 0.5 + index * 0.12 }"
              :class="[
                'flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center',
                index === 0 && 'border-primary bg-primary/5',
              ]"
            >
              <component :is="reason.icon" class="text-primary size-5" />
              <span class="text-xs leading-tight font-medium">{{
                t(`landing.preview.${reason.key}`)
              }}</span>
              <span class="text-success text-xs font-semibold" dir="ltr">{{ reason.delta }}</span>
            </motion.div>
          </div>
        </motion.div>
      </section>

      <!-- Features -->
      <section id="features" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <motion.div v-bind="reveal" class="max-w-2xl">
          <h2 class="text-3xl font-semibold tracking-tight">{{ t('landing.features.title') }}</h2>
          <p class="text-muted-foreground mt-3 text-lg">{{ t('landing.features.lead') }}</p>
        </motion.div>
        <div class="mt-10 grid gap-4 sm:grid-cols-2">
          <motion.article
            v-for="(feature, index) in features"
            :key="feature.key"
            v-bind="reveal"
            :transition="{ duration: 0.5, delay: index * 0.08 }"
            class="bg-card rounded-2xl border p-6"
          >
            <div class="bg-gold/15 text-gold-foreground grid size-10 place-items-center rounded-xl">
              <component :is="feature.icon" class="size-5" />
            </div>
            <h3 class="mt-4 font-semibold">{{ t(`landing.features.${feature.key}.title`) }}</h3>
            <p class="text-muted-foreground mt-2 leading-relaxed">
              {{ t(`landing.features.${feature.key}.body`) }}
            </p>
          </motion.article>
        </div>
      </section>

      <!-- Steps -->
      <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.h2 v-bind="reveal" class="text-3xl font-semibold tracking-tight">{{
          t('landing.steps.title')
        }}</motion.h2>
        <ol class="mt-10 grid gap-6 md:grid-cols-3">
          <motion.li
            v-for="(step, index) in steps"
            :key="step"
            v-bind="reveal"
            :transition="{ duration: 0.5, delay: index * 0.1 }"
            class="relative border-s ps-5 md:border-s-0 md:border-t md:ps-0 md:pt-5"
          >
            <span class="text-gold-foreground font-mono text-sm font-semibold"
              >0{{ index + 1 }}</span
            >
            <h3 class="mt-2 font-semibold">{{ t(`landing.steps.${step}.title`) }}</h3>
            <p class="text-muted-foreground mt-2 text-sm leading-relaxed">
              {{ t(`landing.steps.${step}.body`) }}
            </p>
          </motion.li>
        </ol>
      </section>

      <!-- Open template -->
      <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.div
          v-bind="reveal"
          class="bg-primary text-primary-foreground rounded-3xl p-6 sm:p-10"
        >
          <div class="flex items-center gap-3">
            <Code2 class="text-gold size-5" />
            <h2 class="text-2xl font-semibold tracking-tight">
              {{ t('landing.openSource.title') }}
            </h2>
          </div>
          <p class="mt-3 max-w-2xl opacity-85">{{ t('landing.openSource.body') }}</p>
        </motion.div>
      </section>

      <!-- Call to action -->
      <section class="mx-auto max-w-6xl px-4 pt-8 pb-24 text-center sm:px-6">
        <motion.div v-bind="reveal">
          <h2 class="text-3xl font-semibold tracking-tight text-balance">
            {{ t('landing.cta.title') }}
          </h2>
          <p class="text-muted-foreground mx-auto mt-3 max-w-xl">{{ t('landing.cta.body') }}</p>
          <Link
            :route="page.props.user ? 'dashboard' : 'new_account.create'"
            :class="buttonVariants({ size: 'lg', class: 'mt-8 h-12 rounded-[14px] px-6' })"
          >
            {{ page.props.user ? t('landing.open') : t('landing.start') }}
            <ArrowRight class="rtl:-scale-x-100" />
          </Link>
        </motion.div>
      </section>
    </MotionConfig>
  </SiteLayout>
</template>
