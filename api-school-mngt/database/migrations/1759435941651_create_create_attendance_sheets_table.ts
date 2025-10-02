import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'attendance_sheets'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('professor_id').unsigned().notNullable()
      table.string('subject', 100).notNullable()
      table.string('class', 100).notNullable()
      table.date('date').notNullable()
      table.time('start_time').notNullable()
      table.time('end_time').nullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      // Clé étrangère
      table.foreign('professor_id').references('users.id').onDelete('CASCADE')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}