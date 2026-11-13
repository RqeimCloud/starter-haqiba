/**
 * Roles and what each may do. The app checks permissions, never role names, so adding a role is
 * one line here and nothing else changes. Add a permission when a feature needs a new kind of
 * access, then grant it to the roles that should have it.
 *
 * The emails in ADMIN_EMAILS are owners: always `admin`, and no one can change their role, so
 * the app can never lose its last admin.
 */
export const permissions = [
  /** Open /admin and see the users. */
  'admin.access',
  /** Change other users' roles, and suspend or restore their accounts. */
  'users.manage',
  /** Read and resolve the error log. */
  'errors.manage',
  /** Read the activity log. */
  'activity.view',
] as const

export type Permission = (typeof permissions)[number]

export const roles = {
  admin: permissions,
  /** Helps users and fixes errors, but cannot change anyone's role or suspend anyone. */
  support: ['admin.access', 'errors.manage', 'activity.view'],
  member: [],
} as const satisfies Record<string, readonly Permission[]>

export type Role = keyof typeof roles

export const roleNames = Object.keys(roles) as Role[]

/** A stored role this version no longer knows reads as `member`: no access by accident. */
export const roleOf = (value: string): Role => (value in roles ? (value as Role) : 'member')
