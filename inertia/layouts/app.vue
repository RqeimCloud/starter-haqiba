<script setup lang="ts">
import { computed, type Component } from 'vue'
import { usePage } from '@inertiajs/vue3'
import { Link } from '@adonisjs/inertia/vue'
import { Form } from '@adonisjs/inertia/vue'
import {
  FolderOpen,
  KeyRound,
  LogOut,
  MailWarning,
  NotebookPen,
  Settings,
  Shield,
} from '@lucide/vue'
import Brand from '~/components/brand.vue'
import FlashToasts from '~/components/flash_toasts.vue'
import SkipLink from '~/components/skip_link.vue'
import LocaleSwitch from '~/components/locale_switch.vue'
import ThemeToggle from '~/components/theme_toggle.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

const page = usePage()
const { t } = useI18n()

type Item = {
  label: string
  route: 'dashboard' | 'files.index' | 'tokens.index' | 'settings.index' | 'admin'
  icon: Component
}
const items = computed<Item[]>(() => [
  { label: t('nav.notes'), route: 'dashboard', icon: NotebookPen },
  { label: t('nav.files'), route: 'files.index', icon: FolderOpen },
  { label: t('nav.tokens'), route: 'tokens.index', icon: KeyRound },
  { label: t('nav.settings'), route: 'settings.index', icon: Settings },
  ...(page.props.user?.permissions.includes('admin.access')
    ? [{ label: t('nav.admin'), route: 'admin' as const, icon: Shield }]
    : []),
])

const path = computed(() => page.url.split('?')[0])
/** The admin area has several pages; its tab stays lit on all of them. */
const isActive = (route: Item['route']) =>
  route === 'admin' ? path.value.startsWith(urlFor('admin')) : path.value === urlFor(route)
</script>

<template>
  <div class="flex min-h-dvh flex-col pt-[env(safe-area-inset-top)]">
    <SkipLink />
    <header class="bg-background/80 sticky top-0 z-20 border-b backdrop-blur">
      <div class="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div class="flex items-center gap-6">
          <Brand />
          <!-- Desktop: links prefetch on hover and the cached page shows at once. -->
          <nav class="hidden items-center gap-1 md:flex" :aria-label="t('nav.menu')">
            <Link
              v-for="item in items"
              :key="item.route"
              :route="item.route"
              prefetch
              :aria-current="isActive(item.route) ? 'page' : undefined"
              :class="
                cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  isActive(item.route) && 'bg-accent'
                )
              "
            >
              <component :is="item.icon" />
              {{ item.label }}
            </Link>
          </nav>
        </div>
        <div class="flex items-center gap-1">
          <LocaleSwitch />
          <ThemeToggle />
          <Link
            route="session.destroy"
            method="post"
            as="button"
            :class="buttonVariants({ variant: 'ghost', size: 'icon' })"
            :aria-label="t('nav.logout')"
          >
            <LogOut class="rtl:-scale-x-100" />
          </Link>
        </div>
      </div>
    </header>

    <main
      id="main"
      tabindex="-1"
      class="mx-auto w-full max-w-5xl flex-1 outline-none px-4 py-8 pb-28 sm:px-6 md:pb-10"
    >
      <div
        v-if="page.props.mailEnabled && page.props.user && !page.props.user.emailVerified"
        class="bg-muted mb-6 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm"
        role="status"
      >
        <MailWarning class="text-muted-foreground size-4 shrink-0" />
        <span class="flex-1">{{ t('auth.verifyBanner') }}</span>
        <Form route="email_verification.store" v-slot="{ processing }">
          <Button type="submit" size="sm" variant="outline" :disabled="processing">{{
            t('auth.verifyResend')
          }}</Button>
        </Form>
      </div>
      <slot />
    </main>

    <!--
      Phone: a bottom tab bar. Each tab is prefetched when it mounts, so a tap renders the
      cached page instantly and Inertia refreshes it from the server in the background.
    -->
    <nav
      class="bg-background/90 fixed inset-x-0 bottom-0 z-20 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      :aria-label="t('nav.menu')"
    >
      <div class="mx-auto flex max-w-md">
        <Link
          v-for="item in items"
          :key="item.route"
          :route="item.route"
          prefetch="mount"
          :aria-current="isActive(item.route) ? 'page' : undefined"
          :class="
            cn(
              'text-muted-foreground flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs',
              isActive(item.route) && 'text-foreground font-medium'
            )
          "
        >
          <component :is="item.icon" class="size-5" />
          {{ item.label }}
        </Link>
      </div>
    </nav>
    <FlashToasts />
  </div>
</template>
