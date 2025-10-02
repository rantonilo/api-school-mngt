import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Student from './student.js'
import AttendanceSheet from './attendance_sheet.js'

export default class Attendance extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare attendanceSheetId: number

  @column()
  declare studentId: number

  @column.dateTime()
  declare scannedAt: DateTime

  @column()
  declare status: 'present' | 'late' | 'absent'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @belongsTo(() => AttendanceSheet)
  declare attendanceSheet: BelongsTo<typeof AttendanceSheet>

  @belongsTo(() => Student)
  declare student: BelongsTo<typeof Student>
}