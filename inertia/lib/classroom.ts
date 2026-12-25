import { AlertTriangle, BookOpen, Check, Hand, Star, Trophy, Users } from '@lucide/vue'

/** The icon names a reason can carry (REASON_ICONS on the server) and how each is drawn. */
export const reasonIcons = {
  hand: Hand,
  check: Check,
  book: BookOpen,
  star: Star,
  users: Users,
  trophy: Trophy,
  alert: AlertTriangle,
} as const

export type ReasonIcon = keyof typeof reasonIcons

export const iconOf = (name: string | null) => reasonIcons[(name ?? 'star') as ReasonIcon] ?? Star

/** Shapes the dashboard pages receive (the operations' answers). */
export type ClassItem = {
  id: number
  name: string
  grade: string | null
  color: string | null
  students: number
}
export type StudentItem = {
  id: number
  fullName: string
  studentNo: string | null
  code: string
  points: number
  avatarColor: string | null
  classId: number
  className: string | null
}
export type Award = {
  id: number
  studentId: number
  studentName: string | null
  reasonLabel: string | null
  delta: number
  awardedAt: string | null
}
export type ReasonItem = {
  id: number
  label: string
  delta: number
  icon: string | null
  color: string | null
}

/** +3 / −2, with a real minus sign. */
export const signed = (delta: number) => `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`

/**
 * A field's error from a dashboard form. These forms post to `webAction`, whose body is the
 * operation's schema and not a route validator, so the error bag arrives untyped.
 */
export const fieldError = (errors: object, name: string) =>
  (errors as Record<string, string | undefined>)[name]
