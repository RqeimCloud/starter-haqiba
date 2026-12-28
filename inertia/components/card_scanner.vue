<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { Camera, CameraOff } from '@lucide/vue'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/**
 * Reads a student's QR card with the device camera and emits what it holds. jsQR is loaded on
 * the first use only, so the page itself stays light.
 */
const emit = defineEmits<{ read: [value: string] }>()
const { t } = useI18n()
const video = ref<HTMLVideoElement | null>(null)
const error = ref('')
const scanning = ref(false)
let decode: typeof import('jsqr').default | null = null
let stream: MediaStream | null = null
let canvas: HTMLCanvasElement | null = null
let frame = 0

function detect() {
  const element = video.value
  if (!scanning.value || !element || !canvas) return
  if (element.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
    canvas.width = element.videoWidth
    canvas.height = element.videoHeight
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (context) {
      context.drawImage(element, 0, 0, canvas.width, canvas.height)
      const image = context.getImageData(0, 0, canvas.width, canvas.height)
      const found = decode?.(image.data, image.width, image.height, {
        inversionAttempts: 'attemptBoth',
      })
      if (found?.data) {
        stop()
        emit('read', found.data)
        return
      }
    }
  }
  frame = requestAnimationFrame(detect)
}

async function start() {
  error.value = ''
  if (!navigator.mediaDevices?.getUserMedia) {
    error.value = t('scan.unsupported')
    return
  }
  try {
    decode ??= (await import('jsqr')).default
    canvas ??= document.createElement('canvas')
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' } },
    })
    if (!video.value) return
    video.value.srcObject = stream
    await video.value.play()
    scanning.value = true
    frame = requestAnimationFrame(detect)
  } catch {
    // No camera, or the teacher refused it: the card's code can be typed instead.
    error.value = t('scan.cameraDenied')
    stop()
  }
}

function stop() {
  scanning.value = false
  cancelAnimationFrame(frame)
  stream?.getTracks().forEach((track) => track.stop())
  stream = null
  if (video.value) video.value.srcObject = null
}

onUnmounted(stop)
</script>

<template>
  <div class="grid gap-3">
    <div v-show="scanning" class="bg-muted relative overflow-hidden rounded-2xl">
      <video ref="video" playsinline muted class="aspect-video w-full object-cover" />
      <div
        class="border-gold pointer-events-none absolute inset-[18%] rounded-2xl border-2 shadow-[0_0_0_999px_rgb(0_0_0/30%)]"
      />
    </div>
    <div>
      <Button v-if="!scanning" type="button" variant="outline" class="h-11" @click="start">
        <Camera />{{ t('scan.camera') }}
      </Button>
      <Button v-else type="button" variant="outline" class="h-11" @click="stop">
        <CameraOff />{{ t('scan.stopCamera') }}
      </Button>
    </div>
    <p v-if="error" role="alert" class="text-destructive text-sm">{{ error }}</p>
  </div>
</template>
