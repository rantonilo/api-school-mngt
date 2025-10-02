import type { HttpContext } from '@adonisjs/core/http'
import AttendanceSheet from '#models/attendance_sheet'
import { DateTime } from 'luxon'

export default class AttendanceSheetsController {
  /**
   * Liste des fiches de présence
   */
  async index({ auth, response }: HttpContext) {
    const user = auth.user!
    let query = AttendanceSheet.query().preload('professor').preload('attendances')

    // Si professeur, ne montrer que ses fiches
    if (user.role === 'professor') {
      query.where('professorId', user.id)
    }

    const sheets = await query.orderBy('date', 'desc').orderBy('start_time', 'desc')

    return response.ok({ attendanceSheets: sheets })
  }

  /**
   * Créer une fiche de présence
   */
  async store({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const data = request.only(['subject', 'class', 'date', 'startTime', 'endTime'])

    const sheet = await AttendanceSheet.create({
      professorId: user.id,
      subject: data.subject,
      class: data.class,
      date: DateTime.fromISO(data.date),
      startTime: data.startTime,
      endTime: data.endTime || null,
    })

    await sheet.load('professor')

    return response.created({
      message: 'Attendance sheet created successfully',
      attendanceSheet: sheet,
    })
  }

  /**
   * Afficher une fiche de présence
   */
  async show({ auth, params, response }: HttpContext) {
    const user = auth.user!
    const sheet = await AttendanceSheet.query()
      .where('id', params.id)
      .preload('professor')
      .preload('attendances', (query) => {
        query.preload('student')
      })
      .firstOrFail()

    // Vérifier l'autorisation
    if (user.role === 'professor' && sheet.professorId !== user.id) {
      return response.forbidden({
        message: 'You are not authorized to view this attendance sheet',
      })
    }

    return response.ok({ attendanceSheet: sheet })
  }
}