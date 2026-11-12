<script setup lang="ts">
import { computed } from 'vue'
import { Head, usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { MotionConfig, motion } from 'motion-v'
import { ArrowRight, Bot, Check, Database, Layers, Rocket, Zap } from '@lucide/vue'
import SiteLayout from '~/layouts/site.vue'
import { Badge } from '~/components/ui/badge'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const page = usePage()
const { t } = useI18n()

const reasons = computed(() => [
  { icon: Database, key: 'one' },
  { icon: Zap, key: 'two' },
  { icon: Rocket, key: 'three' },
  { icon: Bot, key: 'four' },
])
const steps = ['one', 'two', 'three', 'four']
const flow = ['Route', 'Controller', 'Inertia', 'Vue']
const stack = [
  'AdonisJS 7',
  'Inertia 3',
  'Vue 3.5',
  'shadcn-vue',
  'Tailwind CSS 4',
  'VueUse',
  'Motion',
  'Vite 8',
  'Oxlint · Oxfmt',
  'PostgreSQL 18',
  'MCP',
  'Bearer API',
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
    <Head :title="t('landing.title')" />
    <MotionConfig reduced-motion="user">
      <!-- Hero -->
      <section class="mx-auto max-w-6xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
        <motion.div v-bind="reveal">
          <Badge variant="outline" class="bg-background gap-2 rounded-full px-3 py-1">
            <span class="bg-success size-1.5 rounded-full" aria-hidden="true" />
            {{ t('landing.badge') }}
          </Badge>
          <h1
            class="mx-auto mt-6 max-w-3xl text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-6xl"
          >
            {{ t('landing.title') }}
          </h1>
          <p class="text-muted-foreground mx-auto mt-5 max-w-2xl text-lg text-pretty">
            {{ t('landing.lead') }}
          </p>
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              v-if="page.props.user"
              route="dashboard"
              :class="buttonVariants({ size: 'lg', class: 'h-12 rounded-[14px] px-6' })"
            >
              {{ t('landing.open') }} <ArrowRight class="rtl:-scale-x-100" />
            </Link>
            <Link
              v-else
              route="new_account.create"
              :class="buttonVariants({ size: 'lg', class: 'h-12 rounded-[14px] px-6' })"
            >
              {{ t('landing.start') }} <ArrowRight class="rtl:-scale-x-100" />
            </Link>
            <a
              href="#why"
              :class="
                buttonVariants({ variant: 'outline', size: 'lg', class: 'h-12 rounded-[14px]' })
              "
            >
              {{ t('landing.why.title') }}
            </a>
          </div>
        </motion.div>

        <!-- The app itself: a page, its data, and an agent calling the same operation. -->
        <motion.div
          :initial="{ opacity: 0, y: 32, scale: 0.98 }"
          :animate="{ opacity: 1, y: 0, scale: 1 }"
          :transition="{ duration: 0.7, delay: 0.15, ease: 'easeOut' }"
          class="bg-card mx-auto mt-14 max-w-4xl overflow-hidden rounded-2xl border text-start shadow-2xl shadow-black/5"
          aria-hidden="true"
        >
          <div class="flex items-center gap-2 border-b px-4 py-3">
            <span class="size-2.5 rounded-full bg-[#ff5f57]" />
            <span class="size-2.5 rounded-full bg-[#febc2e]" />
            <span class="size-2.5 rounded-full bg-[#28c840]" />
            <span
              dir="ltr"
              class="bg-muted text-muted-foreground mx-auto rounded-md px-3 py-1 font-mono text-xs"
            >
              your-app.rqeim.dev/dashboard
            </span>
          </div>
          <div class="grid md:grid-cols-[1fr_17rem]">
            <div class="p-5 sm:p-6">
              <p class="font-semibold">{{ t('nav.notes') }}</p>
              <div class="mt-4 flex gap-2">
                <div class="bg-muted/60 h-9 flex-1 rounded-md border" />
                <div class="bg-primary h-9 w-16 rounded-md" />
              </div>
              <ul class="mt-4 divide-y rounded-lg border">
                <motion.li
                  v-for="(width, index) in ['w-3/4', 'w-1/2', 'w-2/3']"
                  :key="width"
                  :initial="{ opacity: 0, x: 12 }"
                  :animate="{ opacity: 1, x: 0 }"
                  :transition="{ delay: 0.5 + index * 0.12 }"
                  class="flex items-center justify-between px-4 py-3"
                >
                  <div class="grid w-full gap-1.5">
                    <div :class="['bg-foreground/80 h-2.5 rounded', width]" />
                    <div class="bg-muted-foreground/30 h-2 w-20 rounded" />
                  </div>
                </motion.li>
              </ul>
            </div>
            <div
              class="bg-muted/40 border-t p-5 font-mono text-xs md:border-t-0 md:border-s"
              dir="ltr"
            >
              <p class="text-muted-foreground">POST /mcp · tools/call</p>
              <pre class="mt-3 leading-relaxed whitespace-pre-wrap">
{
  "name": "create_note",
  "arguments": {
    "body": "Ship it"
  }
}</pre>
              <motion.p
                :initial="{ opacity: 0 }"
                :animate="{ opacity: 1 }"
                :transition="{ delay: 1.1 }"
                class="text-success mt-3 flex items-center gap-1.5"
              >
                <Check class="size-3.5" /> <span
                  :dir="page.props.locale === 'ar' ? 'rtl' : 'ltr'"
                  >{{ t('landing.preview') }}</span
                >
              </motion.p>
            </div>
          </div>
        </motion.div>

        <!-- One request path, no API layer in between. -->
        <ol
          class="text-muted-foreground mt-8 flex flex-wrap items-center justify-center gap-2 text-sm"
          dir="ltr"
        >
          <li v-for="(stepName, index) in flow" :key="stepName" class="flex items-center gap-2">
            <span class="bg-background rounded-full border px-3 py-1 font-mono text-xs">{{
              stepName
            }}</span>
            <ArrowRight v-if="index < flow.length - 1" class="size-3.5" />
          </li>
        </ol>
      </section>

      <!-- Why a monolith -->
      <section id="why" class="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <motion.div v-bind="reveal" class="max-w-2xl">
          <h2 class="text-3xl font-semibold tracking-tight">{{ t('landing.why.title') }}</h2>
          <p class="text-muted-foreground mt-3 text-lg">{{ t('landing.why.lead') }}</p>
        </motion.div>
        <div class="mt-10 grid gap-4 sm:grid-cols-2">
          <motion.article
            v-for="(reason, index) in reasons"
            :key="reason.key"
            v-bind="reveal"
            :transition="{ duration: 0.5, delay: index * 0.08 }"
            class="bg-card rounded-2xl border p-6"
          >
            <div class="bg-muted grid size-10 place-items-center rounded-xl">
              <component :is="reason.icon" class="size-5" />
            </div>
            <h3 class="mt-4 font-semibold">{{ t(`landing.why.${reason.key}.title`) }}</h3>
            <p class="text-muted-foreground mt-2 leading-relaxed">
              {{ t(`landing.why.${reason.key}.body`) }}
            </p>
          </motion.article>
        </div>
      </section>

      <!-- How it runs on Rqeim Cloud -->
      <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.h2 v-bind="reveal" class="text-3xl font-semibold tracking-tight">{{
          t('landing.how.title')
        }}</motion.h2>
        <ol class="mt-10 grid gap-6 md:grid-cols-4">
          <motion.li
            v-for="(step, index) in steps"
            :key="step"
            v-bind="reveal"
            :transition="{ duration: 0.5, delay: index * 0.1 }"
            class="relative border-s ps-5 md:border-s-0 md:border-t md:ps-0 md:pt-5"
          >
            <span class="text-muted-foreground font-mono text-sm">0{{ index + 1 }}</span>
            <h3 class="mt-2 font-semibold">{{ t(`landing.how.${step}.title`) }}</h3>
            <p class="text-muted-foreground mt-2 text-sm leading-relaxed">
              {{ t(`landing.how.${step}.body`) }}
            </p>
          </motion.li>
        </ol>
      </section>

      <!-- Stack -->
      <section class="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <motion.div v-bind="reveal" class="bg-card rounded-3xl border p-6 sm:p-10">
          <div class="flex items-center gap-3">
            <Layers class="size-5" />
            <h2 class="text-2xl font-semibold tracking-tight">{{ t('landing.stack.title') }}</h2>
          </div>
          <p class="text-muted-foreground mt-3 max-w-2xl">{{ t('landing.stack.lead') }}</p>
          <ul class="mt-6 flex flex-wrap gap-2" dir="ltr">
            <li v-for="item in stack" :key="item">
              <Badge variant="secondary" class="rounded-full px-3 py-1 text-sm font-normal">{{
                item
              }}</Badge>
            </li>
          </ul>
          <p class="text-muted-foreground mt-6 text-sm">{{ t('landing.stack.framework') }}</p>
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
