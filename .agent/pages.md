# Pages: Inertia, areas, navigation, both languages, accessibility

## Inertia is the only way to render a page

- Every screen is an Inertia page: a controller action returns `inertia.render('<area>/<page>',
  props)`, and the page declares its props with `defineProps<{...}>()`. The server type-checks
  `render` against those props.
- Do not build pages that fetch their own data from JSON endpoints, and do not add Edge pages.
  `resources/views/inertia_layout.edge` is the only Edge file.
- Navigate and submit with `Link` and `Form` from `@adonisjs/inertia/vue`, by **route name**
  (`route="tokens.index"`), never by hard-coded URL. Names are typed from `start/routes.ts`; run
  `node ace codegen` after changing routes or pages (`node ace serve` does it for you).
  Commit what it writes under `.adonisjs/`: the production build reads the route registry from
  there (only the dev server regenerates it), so never add `.adonisjs` to `.dockerignore`.
- Shared props (`user`, `locale`, `errors`) and flash (`success`, `error`, `token`) come from
  `app/middleware/inertia_middleware.ts`. Return models through a transformer, never raw.

## Areas and prefixes

| Prefix       | Who                              | Layout                     |
| ------------ | -------------------------------- | -------------------------- |
| `/`          | everyone (landing, public pages) | `inertia/layouts/site.vue` |
| `/auth`      | guests (sign in, sign up, reset) | `inertia/layouts/auth.vue` |
| `/dashboard` | signed-in users                  | `inertia/layouts/app.vue`  |
| `/admin`     | roles with `admin.access`        | `inertia/layouts/app.vue`  |

New pages go under one of these prefixes, with the matching middleware group in `start/routes.ts`.
Moving **between** areas animates with the View Transitions API (`defaults.visitOptions` in
`inertia/app.ts`); moving inside an area swaps instantly. Keep it that way.

## Fast navigation, data from the server

- **One shell, the one Rqeim Account and Rqeim Cloud use** (`inertia/layouts/app.vue`,
  `inertia/components/app_navigation.vue`): from `lg` up a top bar above the page (the mark, the
  destinations, language/theme/sign-out) while there are at most `TOP_BAR_MAX` (5) destinations,
  and an icon rail on the inline start once there are more, beside the page in one floating
  card; below `lg` the page alone and a bottom bar of four destinations plus «المزيد», a sheet
  with every destination and the same controls. Add a destination to `items` in the layout only;
  the shell picks the bar or the rail by their count.
- Changing the language is a plain link (`GET /locale/:locale`), so the browser reloads the page
  whole: nothing remembered or prefetched in the old language survives.
- Links prefetch: `prefetch` (hover) on the bar and the rail, `prefetch="mount"` in the phone bar. On a phone
  every page this window has seen (visited or prefetched) is painted from memory at once and the
  same visit's request replaces its props (`inertia/lib/instant_navigation.ts`, an Inertia instant
  visit); offline it simply stays, with a banner. Memory only: pages are `no-store` (Inertia
  middleware) and nothing goes to Cache Storage or Web Storage. Never remember `auth/` or
  `errors/` pages, and the copies are dropped when the signed-in user changes.
- Every page is imported eagerly in `inertia/app.ts` (one `app.js`), so a visit never waits for a
  page chunk. Split off with `import()` only a heavy library nothing else needs.
- For a detail page opened from a list, use an instant visit (`instant component="..." :page-props`)
  with the data the list already has; the server's answer replaces it.
- After a write, Inertia reloads the page's props. Do not keep a client-side copy of server data.

## Accessibility

- Every layout starts with a "Skip to content" link (`inertia/components/skip_link.vue`) to
  `<main id="main">`; a new layout keeps both.
- Keyboard focus is always visible: shadcn-vue components have their own ring, and `app.css`
  gives one to any other link or button. Never remove an outline without a replacement.
- Every input has a `<Label>` (use `FormField`), every icon-only button an `aria-label`, and the
  current tab `aria-current="page"`. "Reduce motion" turns transitions and animations off.

## Arabic and English, RTL and LTR

- Every string lives in `resources/lang/ar/app.json` and `resources/lang/en/app.json`: add both
  in the same change. Pages use `useI18n().t('key')`; the server uses `ctx.i18n.t('app.key')`.
  Validation messages are in `resources/lang/ar/validator.json`.
- The server picks the language (cookie, then `Accept-Language`, then Arabic) and renders
  `lang`/`dir` on `<html>`.
- Use logical utilities only: `ms-/me-/ps-/pe-`, `start-/end-`, `text-start/end`, `border-s/e`,
  `rounded-s/e`. Never `ml-/mr-/pl-/pr-/left-/right-`. Arrows and direction icons get
  `rtl:-scale-x-100`. Emails, URLs, codes and tokens get `dir="ltr"`.
- **Controls come from the kit** (`inertia/components/ui/`): `Button`, `Input`, `NativeSelect`,
  `Checkbox`, never a bare `<button>`, `<select>` or `<input>` in a page.
- **What cannot be undone asks first:** wrap its button in `ConfirmDialog`
  (`inertia/components/confirm_dialog.vue`), with a title that names the thing and a sentence that
  says what is lost. `inertia/pages/dashboard/files.vue` shows it.
- Adding a shadcn-vue component: take it from the shadcn-vue registry into
  `inertia/components/ui/<name>/`, import `cn` from `~/lib/utils`, and convert physical classes
  to logical ones.
