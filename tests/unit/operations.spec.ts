import { test } from '@japa/runner'
import { operations } from '#operations/index'
import { openApiDocument } from '#operations/openapi'

type ObjectSchema = { type?: string; properties?: Record<string, { description?: string }> }

test.group('operations', () => {
  test('names are unique snake_case verbs', ({ assert }) => {
    const names = operations.map((op) => op.name)
    assert.lengthOf(new Set(names), names.length)
    for (const name of names) assert.match(name, /^[a-z]+(_[a-z]+)+$/)
  })

  test('each method and path is served once', ({ assert }) => {
    const routes = operations.map((op) => `${op.method} ${op.path}`)
    assert.lengthOf(new Set(routes), routes.length)
  })

  test('every input is an object schema with every field described', ({ assert }) => {
    for (const op of operations) {
      const schema = op.input.toJSONSchema() as ObjectSchema
      assert.equal(schema.type, 'object', op.name)
      for (const [field, property] of Object.entries(schema.properties ?? {})) {
        assert.isNotEmpty(property.description, `${op.name}.${field} has no description`)
      }
    }
  })

  test('path parameters are fields of the input', ({ assert }) => {
    for (const op of operations) {
      const fields = Object.keys((op.input.toJSONSchema() as ObjectSchema).properties ?? {})
      for (const [, name] of op.path.matchAll(/:(\w+)/g)) assert.include(fields, name!, op.name)
    }
  })

  test('the OpenAPI document lists every operation once', ({ assert }) => {
    const document = openApiDocument()
    const ids = Object.values(document.paths).flatMap((methods) =>
      Object.values(methods).map((entry) => (entry as { operationId: string }).operationId)
    )
    assert.sameMembers(
      ids,
      operations.map((op) => op.name)
    )
  })
})
