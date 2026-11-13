import type User from '#models/user'
import { BaseTransformer } from '@adonisjs/core/transformers'

export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    return {
      ...this.pick(this.resource, ['id', 'fullName', 'email', 'initials', 'emailVerified']),
      role: this.resource.effectiveRole,
      /** Pages hide what the user cannot do; the server still checks every request. */
      permissions: [...this.resource.permissions],
    }
  }
}
