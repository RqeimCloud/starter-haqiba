<script setup lang="ts">
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'reka-ui'
import { buttonVariants } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/**
 * Asks before what cannot be undone. Wrap the button that starts it, inside its `Form`:
 * `type="button"` on that button, and `@confirm="submit()"` here. `title` names the thing,
 * `description` says what is lost, `action` is the same word as the button.
 */
defineProps<{ title: string; description: string; action: string }>()
defineEmits<{ confirm: [] }>()
const { t, dir } = useI18n()
</script>

<template>
  <AlertDialogRoot>
    <AlertDialogTrigger as-child><slot /></AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay
        class="data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50"
      />
      <AlertDialogContent
        :dir="dir"
        class="bg-card text-card-foreground data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 fixed inset-0 z-50 m-auto grid h-fit w-[calc(100%-2rem)] max-w-md gap-2 rounded-2xl border p-6 text-start shadow-lg"
      >
        <AlertDialogTitle class="text-lg font-semibold break-words">{{ title }}</AlertDialogTitle>
        <AlertDialogDescription class="text-muted-foreground text-sm">
          {{ description }}
        </AlertDialogDescription>
        <div class="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel :class="buttonVariants({ variant: 'outline', size: 'lg' })">
            {{ t('common.cancel') }}
          </AlertDialogCancel>
          <AlertDialogAction
            :class="buttonVariants({ variant: 'destructive', size: 'lg' })"
            @click="$emit('confirm')"
          >
            {{ action }}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
