/*
|--------------------------------------------------------------------------
| Validator file
|--------------------------------------------------------------------------
|
| Global VineJS behaviour: date outputs become Luxon DateTime instances,
| ready for Lucid models, and `.meta()` no longer lets a field be null.
|
*/

import { DateTime } from 'luxon'
import vine, { symbols, VineDate } from '@vinejs/vine'

declare module '@vinejs/vine/types' {
  interface VineGlobalTransforms {
    date: DateTime
  }
}

VineDate.transform((value) => DateTime.fromJSDate(value))

/**
 * VineJS 4.4.0 makes every string, number, boolean or enum field with `.meta()` accept null, so
 * an empty text (null by the time it is validated) passed as a required one. Only `.nullable()`
 * may do that. Remove this once https://github.com/vinejs/vine/issues/163 is released.
 */
const metaPrototype = Object.getPrototypeOf(vine.string().meta({}))
const parse = metaPrototype[symbols.PARSE]
metaPrototype[symbols.PARSE] = function (...args: unknown[]) {
  const node = parse.apply(this, args)
  node.allowNull = this.allowNull === true
  return node
}
