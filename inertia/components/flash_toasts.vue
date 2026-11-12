<script setup lang="ts">
import { watch } from 'vue'
import { toast } from 'vue-sonner'
import { usePage } from '@inertiajs/vue3'
import { Toaster } from '~/components/ui/sonner'
import { useI18n } from '~/lib/i18n'
import 'vue-sonner/style.css'

const page = usePage()
const { dir } = useI18n()

watch(
  () => page.flash,
  (flash) => {
    if (flash.error) toast.error(flash.error, { id: 'flash' })
    if (flash.success) toast.success(flash.success, { id: 'flash' })
  },
  { immediate: true }
)
</script>

<template>
  <Toaster position="top-center" :dir="dir" rich-colors />
</template>
