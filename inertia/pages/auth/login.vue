<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import { Form, Link } from '@adonisjs/inertia/vue'
import AuthLayout from '~/layouts/auth.vue'
import FormField from '~/components/form_field.vue'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <AuthLayout>
    <Head :title="t('auth.loginTitle')" />
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ t('auth.loginTitle') }}</h1>
    <p class="text-muted-foreground mt-1 mb-8">{{ t('auth.loginLead') }}</p>

    <Form v-slot="{ processing, errors }" route="session.store" class="grid gap-5">
      <FormField
        name="email"
        type="email"
        autocomplete="username"
        :label="t('auth.email')"
        :error="errors.email"
      />
      <FormField
        name="password"
        type="password"
        autocomplete="current-password"
        :label="t('auth.password')"
        :error="errors.password"
      />
      <Link
        route="password_reset.create"
        class="text-muted-foreground -mt-2 justify-self-end text-sm underline-offset-4 hover:underline"
        >{{ t('auth.forgotLink') }}</Link
      >
      <label class="flex items-center gap-2 text-sm">
        <Checkbox name="remember" />
        {{ t('auth.remember') }}
      </label>
      <Button
        type="submit"
        class="h-12 rounded-[14px]"
        :disabled="processing"
        :aria-busy="processing"
      >
        {{ processing ? t('auth.wait') : t('auth.submitLogin') }}
      </Button>
    </Form>

    <p class="text-muted-foreground mt-6 text-center text-sm">
      {{ t('auth.noAccount') }}
      <Link
        route="new_account.create"
        class="text-foreground font-medium underline-offset-4 hover:underline"
        >{{ t('nav.signup') }}</Link
      >
    </p>
  </AuthLayout>
</template>
