<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { ChevronDown } from '@lucide/vue'
import { cn } from '~/lib/utils'

/** The browser's own list, which a phone shows in its own picker; the kit gives it its look. */
defineOptions({ inheritAttrs: false })
const props = defineProps<{
  class?: HTMLAttributes['class']
  modelValue?: string | number | null
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <span data-slot="native-select" class="relative inline-flex">
    <!-- The model is set before the page's own @change runs. Without v-model the browser keeps the
         choice, and <option selected> gives the first one. -->
    <select
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      v-bind="{
        ...$attrs,
        ...(props.modelValue === undefined ? {} : { value: props.modelValue }),
      }"
      :class="
        cn(
          'border-input dark:bg-input/30 h-9 w-full min-w-0 appearance-none rounded-md border bg-transparent ps-3 pe-8 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:opacity-50 md:text-sm',
          'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-3',
          'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
          '[&>option]:bg-popover [&>option]:text-popover-foreground',
          props.class
        )
      "
    >
      <slot />
    </select>
    <ChevronDown
      aria-hidden="true"
      class="text-muted-foreground pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2"
    />
  </span>
</template>
