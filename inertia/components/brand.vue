<script setup lang="ts">
import { Link } from '@adonisjs/inertia/vue'
import { useI18n } from '~/lib/i18n'

/** `compact`: the mark alone (the desktop rail); the name stays for screen readers. */
defineProps<{ compact?: boolean }>()
const { t } = useI18n()
</script>

<template>
  <Link route="home" class="flex items-center gap-2 font-semibold tracking-tight">
    <img
      :src="'/icons/icon-192.png'"
      alt=""
      :class="['shrink-0 rounded-[22%]', compact ? 'size-10' : 'size-8']"
      width="40"
      height="40"
    />
    <span :class="{ 'sr-only': compact }">{{ t('name') }}</span>
  </Link>
</template>
