import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './user.js'
import Attendance from './attendance.js'

export default class AttendanceSheet extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare professorId: number

  @column()
  declare subject: string

  @column()
  declare class: string

  @column.date()
  declare date: DateTime

  @column()
  declare startTime: string

  @column()
  declare endTime: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User, {
    foreignKey: 'professorId',
  })
  declare professor: BelongsTo<typeof User>

  @hasMany(() => Attendance)
  declare attendances: HasMany<typeof Attendance>
}