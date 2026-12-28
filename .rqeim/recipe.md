# Recipe: one complete feature in Teacher's Kit

Rqeim gives this file to the agent working in an app made from this template, read at the
template commit the app was made from. `AGENTS.md` holds the rules and `.agent/` the
details of each part; this is the path a
change takes. Classes and students are the worked example: copy their shape.

If the project has its own `.rqeim/recipe.md` and it differs from this text, follow that one: the
project started from a ready application with its own shape.

## The path, in order (classes and students)

1. **Table:** `node ace make:migration <name>`, like
   `database/migrations/1800000000014_create_school_tables.ts`. A row that belongs to a person has
   `user_id` → `users.id` with `ON DELETE CASCADE` and an index on `(user_id, id)`. Add only;
   never rename or drop in the same release.
2. **Model:** `app/models/school_class.ts`, `app/models/student.ts`. Times through the model, or `dbTime()`, never `new Date()`.
3. **Operation:** `app/operations/classes.ts`. One `operation()` per action, named `verb_noun`, with
   `risk`, `method`, `path` and a VineJS input whose every field is bounded and has
   `.meta({ description })`. Every query is scoped to `user.id`; a missing row is
   `OperationError('not_found')`. Return a plain object (`present`), never a model (`presentStudent`).
4. **Register it:** add it to `app/operations/index.ts`. That alone opens `/api/v1` and `/mcp`.
5. **Web door:** a controller action that calls `perform(op, user, input, 'web')`
   through `webAction(ctx, op, '<success key>')` (`app/services/web_action.ts`, used by
   `app/controllers/students_controller.ts`): it validates with `op.input`, flashes the success
   or the refusal (`app.refusals.<op name>`) and redirects back. Routes go in `start/routes.ts` under their area's prefix and
   middleware, with a name.
6. **Page:** `inertia/pages/<area>/<page>.vue` with `defineProps<{...}>()`, the area's layout, and
   `Form`/`Link` from `@adonisjs/inertia/vue` by route name. Components from
   `inertia/components/ui/`, never a bare `<button>` or `<select>`; deleting asks first with
   `ConfirmDialog` (`inertia/pages/dashboard/files.vue`). No `fetch` for the page's own data.
7. **Text:** every string in both `resources/lang/ar/app.json` and `resources/lang/en/app.json`.
   Arabic is RTL: logical properties (`ms-`, `pe-`, `start`), never `left`/`right`.
8. **Personal data:** add the table to `SettingsController.export`
   (`app/controllers/settings_controller.ts`).
9. **Sample data:** extend `database/seeders/main_seeder.ts` so a fresh copy shows it.
10. **Tests:** in `tests/functional/classroom.spec.ts` style: create and list through `/api/v1` with
    `.bearerToken()`, 422 for bad input, and another user's id answers 404.
11. **Generate and check:** `node ace codegen` (commit `.adonisjs/`), `npm run format`, then
    `npm run check` in the copy: the repository's own rules, types, lint and tests in one command.

## Mistakes to avoid

- A page that loads its own data from a JSON route instead of controller props.
- An operation added to its file but not to `app/operations/index.ts`.
- A query not scoped to the signed-in user.
- A route or page change pushed without running `node ace codegen` first (the build reads `.adonisjs/`).
- A string written in one language only, or a hard-coded URL instead of a route name.
