<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePage } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import { useMediaQuery } from '@vueuse/core'
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui'
import {
  FolderOpen,
  KeyRound,
  ListChecks,
  LogOut,
  MailWarning,
  ScanLine,
  Settings,
  Shield,
  Trophy,
  Users,
  X,
} from '@lucide/vue'
import AppNavigation, { type NavItem } from '~/components/app_navigation.vue'
import Brand from '~/components/brand.vue'
import FlashToasts from '~/components/flash_toasts.vue'
import OfflineBanner from '~/components/offline_banner.vue'
import SkipLink from '~/components/skip_link.vue'
import LocaleSwitch from '~/components/locale_switch.vue'
import ThemeToggle from '~/components/theme_toggle.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { urlFor } from '~/client'
import { PHONE_QUERY } from '~/lib/instant_navigation'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * The shell of Rqeim Account and Rqeim Cloud. From `lg` up, an app with few destinations gets a
 * top bar (the mark, the destinations, then language, theme and sign-out) above the page; past
 * `TOP_BAR_MAX` they move to an icon rail on the inline start, which holds a long list without
 * crowding a bar. The page is one floating card. On a phone the page alone and the bottom bar,
 * whose last cell opens a sheet with every destination and the same controls. The document is
 * the only scroller.
 */
const page = usePage()
const { t } = useI18n()

const items = computed<NavItem[]>(() => [
  { key: 'dashboard', label: t('nav.board'), href: urlFor('dashboard'), icon: Trophy },
  { key: 'scan', label: t('nav.scan'), href: urlFor('scan.show'), icon: ScanLine },
  { key: 'students', label: t('nav.students'), href: urlFor('students.index'), icon: Users },
  { key: 'reasons', label: t('nav.reasons'), href: urlFor('reasons.index'), icon: ListChecks },
  { key: 'files', label: t('nav.files'), href: urlFor('files.index'), icon: FolderOpen },
  { key: 'tokens', label: t('nav.tokens'), href: urlFor('tokens.index'), icon: KeyRound },
  { key: 'settings', label: t('nav.settings'), href: urlFor('settings.index'), icon: Settings },
  ...(page.props.user?.permissions.includes('admin.access')
    ? [{ key: 'admin', label: t('nav.admin'), href: urlFor('admin'), icon: Shield }]
    : []),
])

const TOP_BAR_MAX = 5
const sidebar = computed(() => items.value.length > TOP_BAR_MAX)

/** The admin area has several pages; its destination stays lit on all of them. */
const activeKey = computed(() => {
  const path = page.url.split('?')[0]!
  const match = items.value.find((item) =>
    ['admin', 'students'].includes(item.key) ? path.startsWith(item.href) : path === item.href
  )
  return match?.key ?? ''
})

// The bar mounts on phones only, so its `prefetch="mount"` never runs on a desktop.
const isPhone = useMediaQuery(PHONE_QUERY)
const moreOpen = ref(false)
</script>

<template>
  <div
    :class="
      cn(
        'bg-background flex min-h-dvh ps-[env(safe-area-inset-left)] pe-[env(safe-area-inset-right)]',
        !sidebar && 'flex-col'
      )
    "
  >
    <SkipLink />
    <header v-if="!sidebar" class="hidden h-16 items-center gap-6 px-6 lg:flex">
      <Brand />
      <nav :aria-label="t('nav.menu')" class="flex min-w-0 items-center gap-1">
        <Link
          v-for="item in items"
          :key="item.key"
          :href="item.href"
          prefetch
          :aria-current="activeKey === item.key ? 'page' : undefined"
          :class="
            cn(
              'focus-visible:ring-ring flex h-9 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2',
              activeKey === item.key
                ? 'bg-foreground/[0.06] text-foreground'
                : 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground'
            )
          "
        >
          <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
          {{ item.label }}
        </Link>
      </nav>
      <div class="ms-auto flex items-center gap-2">
        <LocaleSwitch compact />
        <ThemeToggle />
        <Link
          route="session.destroy"
          method="post"
          as="button"
          :class="buttonVariants({ variant: 'ghost', size: 'icon' })"
          :aria-label="t('nav.logout')"
          :title="t('nav.logout')"
        >
          <LogOut class="rtl:-scale-x-100" />
        </Link>
      </div>
    </header>
    <aside
      v-if="sidebar"
      class="hidden w-[88px] shrink-0 flex-col items-center self-start py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh"
    >
      <Brand compact />
      <AppNavigation variant="rail" :items="items" :active-key="activeKey" class="mt-6 px-1" />
      <div class="mt-auto flex flex-col items-center gap-2">
        <LocaleSwitch compact />
        <ThemeToggle />
        <Link
          route="session.destroy"
          method="post"
          as="button"
          :class="buttonVariants({ variant: 'ghost', size: 'icon' })"
          :aria-label="t('nav.logout')"
          :title="t('nav.logout')"
        >
          <LogOut class="rtl:-scale-x-100" />
        </Link>
      </div>
    </aside>

    <!-- The page: one card, full-bleed on a phone and floating from sm up. -->
    <div :class="cn('flex min-w-0 flex-1 flex-col sm:p-3', !sidebar && 'lg:pt-0')">
      <main
        id="main"
        tabindex="-1"
        class="bg-card ring-border/60 flex w-full flex-1 flex-col shadow-xs ring-1 outline-none sm:rounded-3xl"
      >
        <div
          class="mx-auto w-full max-w-5xl flex-1 px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-32 sm:px-8 sm:pt-8 lg:pb-12"
        >
          <OfflineBanner />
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
        </div>
      </main>
    </div>

    <template v-if="isPhone">
      <AppNavigation
        variant="bottom"
        :items="items"
        :active-key="activeKey"
        more
        @more="moreOpen = true"
      />
      <!-- «المزيد»: every destination, then language, theme and sign-out, in one bottom sheet. -->
      <DialogRoot v-model:open="moreOpen">
        <DialogPortal>
          <DialogOverlay
            class="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-40 bg-black/40"
          />
          <DialogContent
            :aria-describedby="undefined"
            class="bg-card data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom fixed inset-x-0 bottom-0 z-50 rounded-t-2xl pb-[calc(env(safe-area-inset-bottom)+1rem)] outline-none"
          >
            <DialogTitle class="sr-only">{{ t('nav.menu') }}</DialogTitle>
            <div class="flex items-center justify-between gap-3 px-5 pt-4">
              <Brand />
              <DialogClose
                :class="buttonVariants({ variant: 'ghost', size: 'icon' })"
                :aria-label="t('common.close')"
              >
                <X class="size-4" aria-hidden="true" />
              </DialogClose>
            </div>
            <nav class="mt-3 flex flex-col gap-0.5 px-3" :aria-label="t('nav.menu')">
              <Link
                v-for="item in items"
                :key="item.key"
                :href="item.href"
                :aria-current="activeKey === item.key ? 'page' : undefined"
                :class="
                  cn(
                    'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                    activeKey === item.key
                      ? 'bg-foreground/[0.06] text-foreground'
                      : 'text-muted-foreground hover:bg-foreground/[0.04] hover:text-foreground'
                  )
                "
                @click="moreOpen = false"
              >
                <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
              </Link>
            </nav>
            <div class="mt-3 flex items-center justify-center gap-2 border-t px-5 pt-4">
              <LocaleSwitch />
              <ThemeToggle />
              <Link
                route="session.destroy"
                method="post"
                as="button"
                :class="buttonVariants({ variant: 'ghost', size: 'sm' })"
              >
                <LogOut class="rtl:-scale-x-100" />
                {{ t('nav.logout') }}
              </Link>
            </div>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </template>
    <FlashToasts />
  </div>
</template>
