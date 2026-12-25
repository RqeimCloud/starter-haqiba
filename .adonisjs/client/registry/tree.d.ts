/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  drive: {
    media: {
      serve: typeof routes['drive.media.serve']
    }
  }
  setup: typeof routes['setup'] & {
    store: typeof routes['setup.store']
  }
  home: typeof routes['home']
  privacy: typeof routes['privacy']
  terms: typeof routes['terms']
  robots: typeof routes['robots']
  sitemap: typeof routes['sitemap']
  manifest: typeof routes['manifest']
  health: typeof routes['health']
  locale: {
    update: typeof routes['locale.update']
  }
  reports: {
    client: typeof routes['reports.client']
    csp: typeof routes['reports.csp']
  }
  session: {
    create: typeof routes['session.create']
    store: typeof routes['session.store']
    destroy: typeof routes['session.destroy']
  }
  newAccount: {
    create: typeof routes['new_account.create']
    store: typeof routes['new_account.store']
  }
  passwordReset: {
    create: typeof routes['password_reset.create']
    store: typeof routes['password_reset.store']
    edit: typeof routes['password_reset.edit']
    update: typeof routes['password_reset.update']
  }
  emailVerification: {
    show: typeof routes['email_verification.show']
    store: typeof routes['email_verification.store']
  }
  dashboard: typeof routes['dashboard']
  scan: {
    show: typeof routes['scan.show']
    award: typeof routes['scan.award']
    undo: typeof routes['scan.undo']
  }
  students: {
    index: typeof routes['students.index']
    cards: typeof routes['students.cards']
    storeClass: typeof routes['students.store_class']
    import: typeof routes['students.import']
    store: typeof routes['students.store']
    update: typeof routes['students.update']
    destroy: typeof routes['students.destroy']
  }
  reasons: {
    index: typeof routes['reasons.index']
    store: typeof routes['reasons.store']
    update: typeof routes['reasons.update']
    destroy: typeof routes['reasons.destroy']
    order: typeof routes['reasons.order']
  }
  tokens: {
    index: typeof routes['tokens.index']
    store: typeof routes['tokens.store']
    destroy: typeof routes['tokens.destroy']
  }
  files: {
    index: typeof routes['files.index']
    store: typeof routes['files.store']
    show: typeof routes['files.show']
    destroy: typeof routes['files.destroy']
  }
  settings: {
    index: typeof routes['settings.index']
    profile: typeof routes['settings.profile']
    password: typeof routes['settings.password']
    email: typeof routes['settings.email']
    sessions: typeof routes['settings.sessions']
    export: typeof routes['settings.export']
    destroy: typeof routes['settings.destroy']
  }
  admin: typeof routes['admin'] & {
    errors: typeof routes['admin.errors']
    resolve: typeof routes['admin.resolve']
    activity: typeof routes['admin.activity']
    role: typeof routes['admin.role']
    suspension: typeof routes['admin.suspension']
  }
  api: {
    pointsOverview: typeof routes['api.points_overview']
    listClasses: typeof routes['api.list_classes']
    createClass: typeof routes['api.create_class']
    listStudents: typeof routes['api.list_students']
    findStudent: typeof routes['api.find_student']
    createStudent: typeof routes['api.create_student']
    importStudents: typeof routes['api.import_students']
    updateStudent: typeof routes['api.update_student']
    deleteStudents: typeof routes['api.delete_students']
    listReasons: typeof routes['api.list_reasons']
    createReason: typeof routes['api.create_reason']
    updateReason: typeof routes['api.update_reason']
    deleteReason: typeof routes['api.delete_reason']
    reorderReasons: typeof routes['api.reorder_reasons']
    awardPoints: typeof routes['api.award_points']
    undoPoints: typeof routes['api.undo_points']
    listPoints: typeof routes['api.list_points']
    listErrors: typeof routes['api.list_errors']
    resolveError: typeof routes['api.resolve_error']
    listActivity: typeof routes['api.list_activity']
    listUsers: typeof routes['api.list_users']
    setUserRole: typeof routes['api.set_user_role']
    setUserSuspended: typeof routes['api.set_user_suspended']
  }
  openapi: typeof routes['openapi']
  mcp: typeof routes['mcp'] & {
    notAllowed: typeof routes['mcp.not_allowed']
  }
}
