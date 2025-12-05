import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Attendance from './attendance.js'

export default class Student extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare studentNumber: string

  @column()
  declare lastName: string

  @column()
  declare firstName: string

  @column()
  declare gender: 'M' | 'F' | 'Autre'

  @column.date()
  declare birthDate: DateTime

  @column()
  declare birthPlace: string | null

  @column()
  declare address: string | null

  @column()
  declare email: string

  @column()
  declare phone: string

  @column()
  declare emergencyContactName: string | null

  @column()
  declare emergencyContactPhone: string | null

  @column()
  declare program: string

  @column()
  declare level: string

  @column()
  declare academicYear: string

  @column()
  declare qrCode: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @hasMany(() => Attendance)
  declare attendances: HasMany<typeof Attendance>

  // Computed property pour le nom complet
  get fullName() {
    return `${this.firstName} ${this.lastName}`
  }
}