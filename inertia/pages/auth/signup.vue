<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import AuthLayout from '~/layouts/auth.vue'
import FormField from '~/components/form_field.vue'
import { Button } from '~/components/ui/button'
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <AuthLayout>
    <Head :title="t('auth.signupTitle')" />
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ t('auth.signupTitle') }}</h1>
    <p class="text-muted-foreground mt-1 mb-8">{{ t('auth.signupLead') }}</p>

    <Form v-slot="{ processing, errors }" route="new_account.store" class="grid gap-5">
      <FormField
        name="fullName"
        autocomplete="name"
        :label="t('auth.fullName')"
        :error="errors.fullName"
      />
      <FormField
        name="email"
        type="email"
        autocomplete="email"
        :label="t('auth.email')"
        :error="errors.email"
      />
      <FormField
        name="password"
        type="password"
        autocomplete="new-password"
        :label="t('auth.password')"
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
        {{ processing ? t('auth.wait') : t('auth.submitSignup') }}
      </Button>
    </Form>

    <p class="text-muted-foreground mt-6 text-center text-sm">
      {{ t('auth.haveAccount') }}
      <Link
        route="session.create"
        class="text-foreground font-medium underline-offset-4 hover:underline"
        >{{ t('nav.login') }}</Link
      >
    </p>
  </AuthLayout>
</template>
