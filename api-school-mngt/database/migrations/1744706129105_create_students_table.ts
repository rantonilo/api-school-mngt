import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'students'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      
      // Informations de base
      table.string('student_number', 50).notNullable().unique()
      table.string('last_name', 255).notNullable()
      table.string('first_name', 255).notNullable()
      table.enum('gender', ['M', 'F', 'Autre']).notNullable()
      
      // Naissance
      table.date('birth_date').notNullable()
      table.string('birth_place', 255).nullable()
      
      // Contact
      table.text('address').nullable()
      table.string('email', 255).notNullable()
      table.string('phone', 20).notNullable()
      
      // Contact d'urgence
      table.string('emergency_contact_name', 255).nullable()
      table.string('emergency_contact_phone', 20).nullable()
      
      // Académique
      table.string('program', 100).notNullable()
      table.string('level', 50).notNullable()
      table.string('academic_year', 20).notNullable()
      
      // QR Code
      table.string('qr_code', 255).notNullable().unique()
      
      // Timestamps
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}