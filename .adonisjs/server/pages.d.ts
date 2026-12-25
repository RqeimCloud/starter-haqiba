import '@adonisjs/inertia/types'

import type { VNodeProps, AllowedComponentProps, ComponentInstance } from 'vue'

type ExtractProps<T> = Omit<
  ComponentInstance<T>['$props'],
  keyof VNodeProps | keyof AllowedComponentProps
>

declare module '@adonisjs/inertia/types' {
  export interface InertiaPages {
    'admin/activity': ExtractProps<(typeof import('../../inertia/pages/admin/activity.vue'))['default']>
    'admin/errors': ExtractProps<(typeof import('../../inertia/pages/admin/errors.vue'))['default']>
    'admin/index': ExtractProps<(typeof import('../../inertia/pages/admin/index.vue'))['default']>
    'auth/forgot_password': ExtractProps<(typeof import('../../inertia/pages/auth/forgot_password.vue'))['default']>
    'auth/login': ExtractProps<(typeof import('../../inertia/pages/auth/login.vue'))['default']>
    'auth/reset_password': ExtractProps<(typeof import('../../inertia/pages/auth/reset_password.vue'))['default']>
    'auth/signup': ExtractProps<(typeof import('../../inertia/pages/auth/signup.vue'))['default']>
    'dashboard/cards': ExtractProps<(typeof import('../../inertia/pages/dashboard/cards.vue'))['default']>
    'dashboard/files': ExtractProps<(typeof import('../../inertia/pages/dashboard/files.vue'))['default']>
    'dashboard/index': ExtractProps<(typeof import('../../inertia/pages/dashboard/index.vue'))['default']>
    'dashboard/reasons': ExtractProps<(typeof import('../../inertia/pages/dashboard/reasons.vue'))['default']>
    'dashboard/scan': ExtractProps<(typeof import('../../inertia/pages/dashboard/scan.vue'))['default']>
    'dashboard/settings': ExtractProps<(typeof import('../../inertia/pages/dashboard/settings.vue'))['default']>
    'dashboard/students': ExtractProps<(typeof import('../../inertia/pages/dashboard/students.vue'))['default']>
    'dashboard/tokens': ExtractProps<(typeof import('../../inertia/pages/dashboard/tokens.vue'))['default']>
    'errors/not_found': ExtractProps<(typeof import('../../inertia/pages/errors/not_found.vue'))['default']>
    'errors/server_error': ExtractProps<(typeof import('../../inertia/pages/errors/server_error.vue'))['default']>
    'home': ExtractProps<(typeof import('../../inertia/pages/home.vue'))['default']>
    'legal': ExtractProps<(typeof import('../../inertia/pages/legal.vue'))['default']>
    'setup': ExtractProps<(typeof import('../../inertia/pages/setup.vue'))['default']>
  }
}
