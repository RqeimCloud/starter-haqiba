<script setup lang="ts">
import { computed } from 'vue'
import { useColorMode } from '@vueuse/core'
import { Monitor, Moon, Sun } from '@lucide/vue'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/** auto -> light -> dark. Saved in localStorage; the layout applies it before first paint. */
const { store } = useColorMode()
const { t } = useI18n()
const order = ['auto', 'light', 'dark'] as const
const icon = computed(() => ({ auto: Monitor, light: Sun, dark: Moon })[store.value])
const next = () => {
  store.value = order[(order.indexOf(store.value) + 1) % order.length]
}
</script>

<template>
  <Button variant="ghost" size="icon" :aria-label="t('nav.theme')" @click="next">
    <component :is="icon" />
  </Button>
</template>
