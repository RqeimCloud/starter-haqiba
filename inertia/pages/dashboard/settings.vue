<script setup lang="ts">
/**
 * Three forms ask for the current password; each has its own error bag, so a wrong password
 * shows under the form that was sent, not under all three.
 */
import { Head } from '@inertiajs/vue3'
import { Form } from '@adonisjs/inertia/vue'
import { Download, LogOut, Trash2 } from '@lucide/vue'
import AppLayout from '~/layouts/app.vue'
import FormField from '~/components/form_field.vue'
import { Button, buttonVariants } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { urlFor } from '~/client'
import { useI18n } from '~/lib/i18n'

defineProps<{ profile: { fullName: string | null; email: string } }>()

const { t } = useI18n()
</script>

<template>
  <AppLayout>
    <Head :title="t('settings.title')" />
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('settings.title') }}</h1>
    <p class="text-muted-foreground mt-1">{{ t('settings.lead') }}</p>

    <div class="mt-6 grid max-w-2xl gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{{ t('settings.profile') }}</CardTitle>
        </CardHeader>
        <CardContent>
          <Form v-slot="{ processing, errors }" route="settings.profile" class="grid gap-4">
            <FormField
              name="fullName"
              :label="t('auth.fullName')"
              autocomplete="name"
              :default-value="profile.fullName ?? ''"
              :error="errors.fullName"
            />
            <Button type="submit" class="justify-self-start" :disabled="processing">{{
              t('settings.save')
            }}</Button>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('settings.email') }}</CardTitle>
          <CardDescription>{{ t('settings.emailLead') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            v-slot="{ processing, errors }"
            route="settings.email"
            error-bag="email"
            class="grid gap-4"
          >
            <FormField
              name="email"
              type="email"
              autocomplete="email"
              :label="t('auth.email')"
              :default-value="profile.email"
              :error="errors.email"
            />
            <FormField
              id="email-current-password"
              name="currentPassword"
              type="password"
              autocomplete="current-password"
              :label="t('settings.currentPassword')"
              :error="errors.currentPassword"
            />
            <Button type="submit" class="justify-self-start" :disabled="processing">{{
              t('settings.changeEmail')
            }}</Button>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('settings.password') }}</CardTitle>
          <CardDescription>{{ t('settings.passwordLead') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            v-slot="{ processing, errors }"
            route="settings.password"
            error-bag="password"
            reset-on-success
            class="grid gap-4"
          >
            <FormField
              id="password-current-password"
              name="currentPassword"
              type="password"
              autocomplete="current-password"
              :label="t('settings.currentPassword')"
              :error="errors.currentPassword"
            />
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
            <Button type="submit" class="justify-self-start" :disabled="processing">{{
              t('settings.changePassword')
            }}</Button>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('settings.sessions') }}</CardTitle>
          <CardDescription>{{ t('settings.sessionsLead') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form v-slot="{ processing }" route="settings.sessions">
            <Button type="submit" variant="outline" :disabled="processing">
              <LogOut />{{ t('settings.signOutOthers') }}
            </Button>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{{ t('settings.data') }}</CardTitle>
          <CardDescription>{{ t('settings.dataLead') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <!-- A plain link: the browser saves the file, Inertia stays out of it. -->
          <a
            :href="urlFor('settings.export')"
            download
            :class="buttonVariants({ variant: 'outline' })"
          >
            <Download />{{ t('settings.download') }}
          </a>
        </CardContent>
      </Card>

      <Card class="border-destructive/40">
        <CardHeader>
          <CardTitle class="text-destructive">{{ t('settings.delete') }}</CardTitle>
          <CardDescription>{{ t('settings.deleteLead') }}</CardDescription>
        </CardHeader>
        <CardContent>
          <Form
            v-slot="{ processing, errors }"
            route="settings.destroy"
            error-bag="delete"
            class="grid gap-4"
          >
            <FormField
              id="delete-current-password"
              name="currentPassword"
              type="password"
              autocomplete="current-password"
              :label="t('settings.currentPassword')"
              :error="errors.currentPassword"
            />
            <Button
              type="submit"
              variant="destructive"
              class="justify-self-start"
              :disabled="processing"
            >
              <Trash2 />{{ t('settings.deleteConfirm') }}
            </Button>
          </Form>
        </CardContent>
      </Card>
    </div>
  </AppLayout>
</template>
