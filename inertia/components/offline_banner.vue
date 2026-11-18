<script setup lang="ts">
import { useOnline } from '@vueuse/core'
import { router } from '@inertiajs/vue3'
import { WifiOff } from '@lucide/vue'
import { watch } from 'vue'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/**
 * Offline is a banner, not a cover: on a phone the pages this window has seen still open from
 * memory (lib/instant_navigation.ts). Back online, the page reloads its props from the server.
 */
const online = useOnline()
const { t } = useI18n()
const retry = () => router.reload()
watch(online, (now) => now && retry())
</script>

<template>
  <div
    v-if="!online"
    role="status"
    class="bg-muted mb-4 flex items-center gap-3 rounded-xl px-4 py-2 text-sm"
  >
    <WifiOff class="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
    <span class="flex-1">{{ t('offline.title') }}</span>
    <Button size="sm" variant="outline" class="min-h-11 sm:min-h-8" @click="retry">
      {{ t('offline.retry') }}
    </Button>
  </div>
</template>
