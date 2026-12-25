<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import QRCode from 'qrcode'

/** A QR code drawn in the browser; it holds `value` as it is (a student's card code). */
const props = defineProps<{ value: string; alt: string }>()
const source = ref('')

async function draw() {
  source.value = await QRCode.toDataURL(props.value, {
    width: 320,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0b2a2b', light: '#ffffff' },
  })
}
onMounted(draw)
watch(() => props.value, draw)
</script>

<template>
  <img v-if="source" :src="source" :alt="alt" width="320" height="320" class="size-full" />
  <span v-else class="bg-muted block size-full animate-pulse rounded" />
</template>
