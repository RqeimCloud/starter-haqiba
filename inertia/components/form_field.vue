<script setup lang="ts">
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'

/** Label, input and its server-side error. Email and password stay LTR inside Arabic. */
const props = defineProps<{
  name: string
  label: string
  type?: string
  error?: string
  autocomplete?: string
  placeholder?: string
}>()
const ltr = props.type === 'email' || props.type === 'password'
</script>

<template>
  <div class="grid gap-2">
    <Label :for="name">{{ label }}</Label>
    <Input
      :id="name"
      :name="name"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :dir="ltr ? 'ltr' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${name}-error` : undefined"
      class="h-11"
    />
    <p v-if="error" :id="`${name}-error`" class="text-destructive text-sm">{{ error }}</p>
  </div>
</template>
