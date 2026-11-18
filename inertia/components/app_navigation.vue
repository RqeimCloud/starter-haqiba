<script setup lang="ts">
import { computed, type Component } from 'vue'
import { Link } from '@adonisjs/inertia/vue'
import { Ellipsis } from '@lucide/vue'
import { useI18n } from '~/lib/i18n'
import { cn } from '~/lib/utils'

export type NavItem = { key: string; label: string; href: string; icon: Component }

/**
 * One list of destinations in two shapes, the shell Rqeim Account and Rqeim Cloud share:
 * `rail` is the icon rail on the inline start from `lg` up, `bottom` the phone tab bar (a
 * floating glass bar on iPhone, docked elsewhere). With `more`, the bar keeps four cells and
 * the last one opens the shell's sheet, which holds the whole list.
 */
const props = defineProps<{
  variant: 'rail' | 'bottom'
  items: NavItem[]
  activeKey: string
  more?: boolean
}>()
defineEmits<{ more: [] }>()
const { t } = useI18n()

// The sheet also holds language, theme and sign-out, so `more` always shows its cell.
const barItems = computed(() => (props.more ? props.items.slice(0, 4) : props.items))
const isActive = (key: string) => props.activeKey === key

const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

const barClass = isIOS
  ? 'fixed inset-x-4 bottom-[max(env(safe-area-inset-bottom),12px)] rounded-[32px] border border-black/[0.06] bg-white/70 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_8px_32px_rgba(0,0,0,0.08)] backdrop-blur-[24px] backdrop-saturate-[180%] dark:border-white/10 dark:bg-[rgba(28,28,30,0.65)]'
  : 'bg-background/95 fixed inset-x-0 bottom-0 border-t px-2 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] backdrop-blur'

const tabClass = (active: boolean) =>
  cn(
    'flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors',
    isIOS ? 'rounded-3xl active:scale-95 motion-reduce:active:scale-100' : 'rounded-lg',
    active
      ? cn('text-foreground', isIOS && 'bg-white/80 shadow-sm dark:bg-white/15')
      : 'text-muted-foreground'
  )
</script>

<template>
  <!-- Desktop links prefetch on hover; the page shows at once and refreshes from the server. -->
  <nav v-if="variant === 'rail'" :aria-label="t('nav.menu')" class="flex w-full flex-col gap-1">
    <Link
      v-for="item in items"
      :key="item.key"
      :href="item.href"
      prefetch
      :aria-current="isActive(item.key) ? 'page' : undefined"
      class="group flex w-full flex-col items-center gap-1 rounded-2xl py-1 outline-none"
    >
      <span
        :class="
          cn(
            'group-focus-visible:ring-ring flex size-11 items-center justify-center rounded-[14px] transition-colors group-focus-visible:ring-2',
            isActive(item.key)
              ? 'bg-foreground/[0.06] text-foreground'
              : 'text-muted-foreground group-hover:bg-foreground/[0.04] group-hover:text-foreground'
          )
        "
      >
        <component :is="item.icon" class="size-[22px]" stroke-width="1.75" aria-hidden="true" />
      </span>
      <span
        :class="
          cn(
            'w-full truncate px-1 text-center text-[11px] leading-4',
            isActive(item.key)
              ? 'text-foreground font-medium'
              : 'text-muted-foreground group-hover:text-foreground'
          )
        "
        >{{ item.label }}</span
      >
    </Link>
  </nav>

  <!--
    Phone: every tab is prefetched when the bar mounts, so a tap paints the page from memory at
    once (lib/instant_navigation.ts) and the server's answer replaces it.
  -->
  <nav
    v-else
    :aria-label="t('nav.menu')"
    :class="cn(barClass, 'z-30 grid auto-cols-fr grid-flow-col items-center lg:hidden')"
  >
    <Link
      v-for="item in barItems"
      :key="item.key"
      :href="item.href"
      prefetch="mount"
      :aria-current="isActive(item.key) ? 'page' : undefined"
      :class="tabClass(isActive(item.key))"
    >
      <component :is="item.icon" class="size-5 shrink-0" aria-hidden="true" />
      <span class="max-w-full truncate text-[11px] leading-none font-medium">{{ item.label }}</span>
    </Link>
    <button v-if="more" type="button" :class="tabClass(false)" @click="$emit('more')">
      <Ellipsis class="size-5 shrink-0" aria-hidden="true" />
      <span class="max-w-full truncate text-[11px] leading-none font-medium">{{
        t('nav.more')
      }}</span>
    </button>
  </nav>
</template>
