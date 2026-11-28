<script setup lang="ts">
import { Head } from '@inertiajs/vue3'
import AuthLayout from '~/layouts/auth.vue'
import FormField from '~/components/form_field.vue'
import { Button } from '~/components/ui/button'
import { Form } from '@adonisjs/inertia/vue'
import { useI18n } from '~/lib/i18n'

const { t } = useI18n()
</script>

<template>
  <AuthLayout>
    <Head :title="t('setup.title')" />
    <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">{{ t('setup.title') }}</h1>
    <p class="text-muted-foreground mt-1 mb-8">{{ t('setup.lead') }}</p>

    <Form
      v-slot="{ processing, errors }"
      :action="{ url: '/setup', method: 'post' }"
      class="grid gap-5"
    >
      <FormField
        name="fullName"
        autocomplete="name"
        :label="t('setup.name')"
        :error="errors.fullName"
      />
      <FormField
        name="email"
        type="email"
        autocomplete="username"
        :label="t('setup.email')"
        :error="errors.email"
      />
      <FormField
        name="password"
        type="password"
        autocomplete="new-password"
        :label="t('setup.password')"
        :error="errors.password"
      />
      <FormField
        name="passwordConfirmation"
        type="password"
        autocomplete="new-password"
        :label="t('setup.confirm')"
        :error="errors.passwordConfirmation"
      />
      <Button type="submit" class="h-11" :disabled="processing">{{ t('setup.submit') }}</Button>
    </Form>
    <p class="text-muted-foreground mt-6 text-xs">{{ t('setup.note') }}</p>
  </AuthLayout>
</template>
