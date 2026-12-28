import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'drive.media.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'setup': { paramsTuple?: []; params?: {} }
    'setup.store': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'privacy': { paramsTuple?: []; params?: {} }
    'terms': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'manifest': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'locale.update': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'reports.client': { paramsTuple?: []; params?: {} }
    'reports.csp': { paramsTuple?: []; params?: {} }
    'session.create': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'password_reset.create': { paramsTuple?: []; params?: {} }
    'password_reset.store': { paramsTuple?: []; params?: {} }
    'password_reset.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'password_reset.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'email_verification.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'dashboard.store': { paramsTuple?: []; params?: {} }
    'dashboard.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tokens.index': { paramsTuple?: []; params?: {} }
    'tokens.store': { paramsTuple?: []; params?: {} }
    'tokens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'files.index': { paramsTuple?: []; params?: {} }
    'files.store': { paramsTuple?: []; params?: {} }
    'files.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'files.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'email_verification.store': { paramsTuple?: []; params?: {} }
    'settings.index': { paramsTuple?: []; params?: {} }
    'settings.profile': { paramsTuple?: []; params?: {} }
    'settings.password': { paramsTuple?: []; params?: {} }
    'settings.email': { paramsTuple?: []; params?: {} }
    'settings.sessions': { paramsTuple?: []; params?: {} }
    'settings.export': { paramsTuple?: []; params?: {} }
    'settings.destroy': { paramsTuple?: []; params?: {} }
    'admin': { paramsTuple?: []; params?: {} }
    'admin.errors': { paramsTuple?: []; params?: {} }
    'admin.resolve': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.activity': { paramsTuple?: []; params?: {} }
    'admin.role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.suspension': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.list_notes': { paramsTuple?: []; params?: {} }
    'api.create_note': { paramsTuple?: []; params?: {} }
    'api.delete_note': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.list_errors': { paramsTuple?: []; params?: {} }
    'api.resolve_error': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.list_activity': { paramsTuple?: []; params?: {} }
    'api.list_users': { paramsTuple?: []; params?: {} }
    'api.set_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.set_user_suspended': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'openapi': { paramsTuple?: []; params?: {} }
    'mcp': { paramsTuple?: []; params?: {} }
    'mcp.not_allowed': { paramsTuple?: []; params?: {} }
  }
  GET: {
    'drive.media.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'setup': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'privacy': { paramsTuple?: []; params?: {} }
    'terms': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'manifest': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'locale.update': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'session.create': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'password_reset.create': { paramsTuple?: []; params?: {} }
    'password_reset.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'email_verification.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'tokens.index': { paramsTuple?: []; params?: {} }
    'files.index': { paramsTuple?: []; params?: {} }
    'files.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.index': { paramsTuple?: []; params?: {} }
    'settings.export': { paramsTuple?: []; params?: {} }
    'admin': { paramsTuple?: []; params?: {} }
    'admin.errors': { paramsTuple?: []; params?: {} }
    'admin.activity': { paramsTuple?: []; params?: {} }
    'api.list_notes': { paramsTuple?: []; params?: {} }
    'api.list_errors': { paramsTuple?: []; params?: {} }
    'api.list_activity': { paramsTuple?: []; params?: {} }
    'api.list_users': { paramsTuple?: []; params?: {} }
    'openapi': { paramsTuple?: []; params?: {} }
    'mcp.not_allowed': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'drive.media.serve': { paramsTuple: [...ParamValue[]]; params: {'*': ParamValue[]} }
    'setup': { paramsTuple?: []; params?: {} }
    'home': { paramsTuple?: []; params?: {} }
    'privacy': { paramsTuple?: []; params?: {} }
    'terms': { paramsTuple?: []; params?: {} }
    'robots': { paramsTuple?: []; params?: {} }
    'sitemap': { paramsTuple?: []; params?: {} }
    'manifest': { paramsTuple?: []; params?: {} }
    'health': { paramsTuple?: []; params?: {} }
    'locale.update': { paramsTuple: [ParamValue]; params: {'locale': ParamValue} }
    'session.create': { paramsTuple?: []; params?: {} }
    'new_account.create': { paramsTuple?: []; params?: {} }
    'password_reset.create': { paramsTuple?: []; params?: {} }
    'password_reset.edit': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'email_verification.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'dashboard': { paramsTuple?: []; params?: {} }
    'tokens.index': { paramsTuple?: []; params?: {} }
    'files.index': { paramsTuple?: []; params?: {} }
    'files.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.index': { paramsTuple?: []; params?: {} }
    'settings.export': { paramsTuple?: []; params?: {} }
    'admin': { paramsTuple?: []; params?: {} }
    'admin.errors': { paramsTuple?: []; params?: {} }
    'admin.activity': { paramsTuple?: []; params?: {} }
    'openapi': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'setup.store': { paramsTuple?: []; params?: {} }
    'reports.client': { paramsTuple?: []; params?: {} }
    'reports.csp': { paramsTuple?: []; params?: {} }
    'session.store': { paramsTuple?: []; params?: {} }
    'new_account.store': { paramsTuple?: []; params?: {} }
    'password_reset.store': { paramsTuple?: []; params?: {} }
    'password_reset.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'session.destroy': { paramsTuple?: []; params?: {} }
    'dashboard.store': { paramsTuple?: []; params?: {} }
    'tokens.store': { paramsTuple?: []; params?: {} }
    'files.store': { paramsTuple?: []; params?: {} }
    'email_verification.store': { paramsTuple?: []; params?: {} }
    'settings.profile': { paramsTuple?: []; params?: {} }
    'settings.password': { paramsTuple?: []; params?: {} }
    'settings.email': { paramsTuple?: []; params?: {} }
    'settings.sessions': { paramsTuple?: []; params?: {} }
    'admin.resolve': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'admin.suspension': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.create_note': { paramsTuple?: []; params?: {} }
    'api.resolve_error': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.set_user_role': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'api.set_user_suspended': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'mcp': { paramsTuple?: []; params?: {} }
  }
  DELETE: {
    'dashboard.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'tokens.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'files.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'settings.destroy': { paramsTuple?: []; params?: {} }
    'api.delete_note': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'mcp.not_allowed': { paramsTuple?: []; params?: {} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}