import type { Knex } from 'knex'
import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * A teacher's classroom: classes, their students (each with a card code), the reasons points are
 * given or taken for, and every award. Every row belongs to one account (`user_id`), so two
 * teachers on the same app never see each other's students.
 */
/** The account a row belongs to; deleting the account deletes its rows. */
const owner = (table: Knex.CreateTableBuilder) =>
  table
    .integer('user_id')
    .notNullable()
    .unsigned()
    .references('id')
    .inTable('users')
    .onDelete('CASCADE')

export default class extends BaseSchema {
  async up() {
    this.schema.createTable('school_classes', (table) => {
      table.increments('id').notNullable()
      owner(table)
      table.string('name', 120).notNullable()
      table.string('grade', 60).nullable()
      table.string('color', 20).nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.index(['user_id', 'name'])
    })

    this.schema.createTable('students', (table) => {
      table.increments('id').notNullable()
      owner(table)
      table
        .integer('class_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('school_classes')
        .onDelete('CASCADE')
      table.string('full_name', 160).notNullable()
      table.string('student_no', 40).nullable()
      // What the printed card's QR holds; unique across the app so a card is never ambiguous.
      table.string('code', 16).notNullable().unique()
      table.integer('points').notNullable().defaultTo(0)
      table.string('avatar_color', 20).nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.index(['user_id', 'class_id'])
    })

    this.schema.createTable('reasons', (table) => {
      table.increments('id').notNullable()
      owner(table)
      table.string('label', 80).notNullable()
      // Positive gives points, negative takes them.
      table.integer('delta').notNullable()
      table.string('icon', 20).nullable()
      table.string('color', 20).nullable()
      table.integer('sort_order').notNullable().defaultTo(0)
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.index(['user_id', 'sort_order'])
    })

    this.schema.createTable('point_entries', (table) => {
      table.increments('id').notNullable()
      owner(table)
      table
        .integer('student_id')
        .notNullable()
        .unsigned()
        .references('id')
        .inTable('students')
        .onDelete('CASCADE')
      table
        .integer('class_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('school_classes')
        .onDelete('SET NULL')
      table
        .integer('reason_id')
        .nullable()
        .unsigned()
        .references('id')
        .inTable('reasons')
        .onDelete('SET NULL')
      // Kept as written, so renaming or deleting a reason never rewrites history.
      table.string('reason_label', 80).nullable()
      table.integer('delta').notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
      table.index(['user_id', 'created_at'])
      table.index(['student_id', 'created_at'])
    })
  }

  async down() {
    this.schema.dropTable('point_entries')
    this.schema.dropTable('reasons')
    this.schema.dropTable('students')
    this.schema.dropTable('school_classes')
  }
}
