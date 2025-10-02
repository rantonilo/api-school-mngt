import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'attendances'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.integer('attendance_sheet_id').unsigned().notNullable()
      table.integer('student_id').unsigned().notNullable()
      table.timestamp('scanned_at').notNullable()
      table.enum('status', ['present', 'late', 'absent']).defaultTo('present')
      table.timestamp('created_at').notNullable()

      // Clés étrangères
      table.foreign('attendance_sheet_id').references('attendance_sheets.id').onDelete('CASCADE')
      table.foreign('student_id').references('students.id').onDelete('CASCADE')

      // Contrainte unique : un étudiant ne peut être marqué qu'une fois par fiche
      table.unique(['attendance_sheet_id', 'student_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}