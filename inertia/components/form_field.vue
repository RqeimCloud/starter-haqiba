<script setup lang="ts">
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'

/**
 * Label, input and its server-side error. Email and password stay LTR inside Arabic. Give an
 * `id` when the same field name appears twice on a page (each form's "current password").
 */
const props = defineProps<{
  name: string
  label: string
  id?: string
  type?: string
  error?: string
  autocomplete?: string
  placeholder?: string
  defaultValue?: string
}>()
const ltr = props.type === 'email' || props.type === 'password'
const id = props.id ?? props.name
</script>

<template>
  <div class="grid gap-2">
    <Label :for="id">{{ label }}</Label>
    <Input
      :id="id"
      :name="name"
      :type="type ?? 'text'"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :default-value="defaultValue"
      :dir="ltr ? 'ltr' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="h-11"
    />
    <p v-if="error" :id="`${id}-error`" class="text-destructive text-sm">{{ error }}</p>
  </div>
</template>
