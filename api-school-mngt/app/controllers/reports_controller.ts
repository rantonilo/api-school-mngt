import type { HttpContext } from '@adonisjs/core/http'
import Attendance from '#models/attendance'
//import AttendanceSheet from '#models/attendance_sheet'
//import Student from '#models/student'
import { DateTime } from 'luxon'

export default class ReportsController {
  /**
   * Rapport des présences avec filtres
   */
  async index({ request, response }: HttpContext) {
    const { startDate, endDate, professorId, classFilter, studentId } = request.qs()

    let query = Attendance.query()
      .preload('student')
      .preload('attendanceSheet', (sheetQuery) => {
        sheetQuery.preload('professor')
      })

    // Filtrer par dates
    if (startDate || endDate) {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        if (startDate) {
          sheetQuery.where('date', '>=', startDate)
        }
        if (endDate) {
          sheetQuery.where('date', '<=', endDate)
        }
      })
    }

    // Filtrer par professeur
    if (professorId) {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        sheetQuery.where('professorId', professorId)
      })
    }

    // Filtrer par classe
    if (classFilter) {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        sheetQuery.where('class', classFilter)
      })
    }

    // Filtrer par étudiant
    if (studentId) {
      query.where('studentId', studentId)
    }

    const attendances = await query.orderBy('scanned_at', 'desc')

    // Statistiques
    const totalPresences = attendances.length
    const uniqueStudents = new Set(attendances.map((a) => a.studentId)).size
    const uniqueSheets = new Set(attendances.map((a) => a.attendanceSheetId)).size

    return response.ok({
      statistics: {
        totalPresences,
        uniqueStudents,
        uniqueSessions: uniqueSheets,
      },
      attendances,
    })
  }

  /**
   * Export des données (CSV)
   */
  async export({ request, response }: HttpContext) {
    const { format = 'csv', startDate, endDate, classFilter } = request.qs()

    let query = Attendance.query()
      .preload('student')
      .preload('attendanceSheet', (sheetQuery) => {
        sheetQuery.preload('professor')
      })

    // Appliquer les filtres
    if (startDate || endDate) {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        if (startDate) {
          sheetQuery.where('date', '>=', startDate)
        }
        if (endDate) {
          sheetQuery.where('date', '<=', endDate)
        }
      })
    }

    if (classFilter) {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        sheetQuery.where('class', classFilter)
      })
    }

    const attendances = await query.orderBy('scanned_at', 'desc')

    if (format === 'csv') {
      // Générer CSV
      const csvHeaders = [
        'Date',
        'Heure de scan',
        'Étudiant',
        'Numéro étudiant',
        'Classe',
        'Matière',
        'Professeur',
        'Statut',
      ].join(',')

      const csvRows = attendances.map((attendance) => {
        return [
          attendance.attendanceSheet.date.toFormat('yyyy-MM-dd'),
          attendance.scannedAt.toFormat('HH:mm:ss'),
          `"${attendance.student.fullName}"`,
          attendance.student.studentNumber,
          attendance.attendanceSheet.class,
          attendance.attendanceSheet.subject,
          `"${attendance.attendanceSheet.professor.fullName}"`,
          attendance.status,
        ].join(',')
      })

      const csv = [csvHeaders, ...csvRows].join('\n')

      response.header('Content-Type', 'text/csv')
      response.header(
        'Content-Disposition',
        `attachment; filename="presences_${DateTime.now().toFormat('yyyy-MM-dd')}.csv"`
      )

      return response.send(csv)
    }

    // Format JSON par défaut
    return response.ok({ attendances })
  }
}