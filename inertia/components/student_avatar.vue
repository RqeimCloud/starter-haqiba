<script setup lang="ts">
/** The student's initial on their colour; decorative, the name is always written beside it. */
defineProps<{ name: string; color: string | null; size?: 'sm' | 'lg' }>()
</script>

<template>
  <span
    :class="[
      'grid shrink-0 place-items-center rounded-full font-semibold text-white',
      size === 'lg' ? 'size-14 text-xl' : 'size-9 text-sm',
    ]"
    :style="{ backgroundColor: color ?? 'var(--primary)' }"
    aria-hidden="true"
    >{{ name.trim().charAt(0) }}</span
  >
</template>
