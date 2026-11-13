<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import AuthLayout from '~/layouts/auth.vue'
import FormField from '~/components/form_field.vue'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

defineProps<{ mailEnabled: boolean }>()

const { t } = useI18n()
</script>

<template>
  <AuthLayout>
    <Head :title="t('auth.forgotTitle')" />
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ t('auth.forgotTitle') }}</h1>
    <p class="text-muted-foreground mt-1 mb-8">{{ t('auth.forgotLead') }}</p>

    <Alert v-if="!mailEnabled" class="mb-6">
      <AlertDescription>{{ t('auth.mailUnavailable') }}</AlertDescription>
    </Alert>

    <Form v-slot="{ processing, errors }" route="password_reset.store" class="grid gap-5">
      <FormField
        name="email"
        type="email"
        autocomplete="username"
        :label="t('auth.email')"
        :error="errors.email"
      />
      <Button
        type="submit"
        class="h-12 rounded-[14px]"
        :disabled="processing || !mailEnabled"
        :aria-busy="processing"
      >
        {{ processing ? t('auth.wait') : t('auth.forgotSubmit') }}
      </Button>
    </Form>

    <p class="text-muted-foreground mt-6 text-center text-sm">
      <Link
        route="session.create"
        class="text-foreground font-medium underline-offset-4 hover:underline"
        >{{ t('auth.backToLogin') }}</Link
      >
    </p>
  </AuthLayout>
</template>
