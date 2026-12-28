<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '~/lib/utils'

/**
 * The browser's own checkbox: a form sends it like any other field. With `value`, `v-model` may be
 * the list of the chosen values. Checked from the start: `:model-value`, never `:checked`.
 */
const props = defineProps<{ class?: HTMLAttributes['class'] }>()
const model = defineModel<boolean | (string | number)[]>()
</script>

<template>
  <input
    v-model="model"
    type="checkbox"
    data-slot="checkbox"
    :class="
      cn(
        'accent-primary focus-visible:ring-ring/50 size-4 shrink-0 rounded outline-none focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50',
        props.class
      )
    "
  />
</template>
