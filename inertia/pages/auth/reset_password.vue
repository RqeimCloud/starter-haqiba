<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import AuthLayout from '~/layouts/auth.vue'
import FormField from '~/components/form_field.vue'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

/** `action` is the signed link itself: posting back to it proves the link a second time. */
defineProps<{ action: string }>()

const { t } = useI18n()
</script>

<template>
  <AuthLayout>
    <Head :title="t('auth.resetTitle')" />
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ t('auth.resetTitle') }}</h1>
    <p class="text-muted-foreground mt-1 mb-8">{{ t('auth.resetLead') }}</p>

    <Form v-slot="{ processing, errors }" :action="action" method="post" class="grid gap-5">
      <FormField
        name="password"
        type="password"
        autocomplete="new-password"
        :label="t('auth.newPassword')"
        :error="errors.password"
      />
      <FormField
        name="passwordConfirmation"
        type="password"
        autocomplete="new-password"
        :label="t('auth.passwordConfirmation')"
        :error="errors.passwordConfirmation"
      />
      <Button
        type="submit"
        class="h-12 rounded-[14px]"
        :disabled="processing"
        :aria-busy="processing"
      >
        {{ processing ? t('auth.wait') : t('auth.resetSubmit') }}
      </Button>
    </Form>
  </AuthLayout>
</template>
