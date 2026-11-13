<script setup lang="ts">
import { usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import Brand from '~/components/brand.vue'
import FlashToasts from '~/components/flash_toasts.vue'
import SkipLink from '~/components/skip_link.vue'
import LocaleSwitch from '~/components/locale_switch.vue'
import ThemeToggle from '~/components/theme_toggle.vue'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const page = usePage()
const { t } = useI18n()
</script>

<template>
  <div class="relative flex min-h-dvh flex-col overflow-x-clip">
    <SkipLink />
    <div
      class="canvas-grid pointer-events-none absolute inset-x-0 top-0 h-[38rem]"
      aria-hidden="true"
    />
    <header
      class="bg-background/80 sticky top-0 z-20 border-b backdrop-blur supports-[backdrop-filter]:bg-background/60"
    >
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Brand />
        <nav class="flex items-center gap-1">
          <LocaleSwitch />
          <ThemeToggle />
          <Link
            v-if="page.props.user"
            route="dashboard"
            prefetch
            :class="buttonVariants({ size: 'sm' })"
            >{{ t('nav.dashboard') }}</Link
          >
          <Link v-else route="session.create" prefetch :class="buttonVariants({ size: 'sm' })">{{
            t('nav.login')
          }}</Link>
        </nav>
      </div>
    </header>

    <main id="main" tabindex="-1" class="outline-none relative flex-1">
      <slot />
    </main>

    <footer class="text-muted-foreground border-t pb-[env(safe-area-inset-bottom)] text-sm">
      <div
        class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 sm:px-6"
      >
        <span>{{ t('landing.footer') }}</span>
        <nav class="flex items-center gap-4" :aria-label="t('nav.menu')">
          <Link route="privacy" class="hover:text-foreground">{{ t('nav.privacy') }}</Link>
          <Link route="terms" class="hover:text-foreground">{{ t('nav.terms') }}</Link>
          <span>© {{ new Date().getFullYear() }}</span>
        </nav>
      </div>
    </footer>
    <FlashToasts />
  </div>
</template>
