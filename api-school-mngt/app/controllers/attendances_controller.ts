import type { HttpContext } from '@adonisjs/core/http'
import Student from '#models/student'
import Attendance from '#models/attendance'
import AttendanceSheet from '#models/attendance_sheet'
import { DateTime } from 'luxon'

export default class AttendancesController {
  /**
   * Scanner un QR code pour marquer la présence
   */
  async scan({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const { qrCode, attendanceSheetId } = request.only(['qrCode', 'attendanceSheetId'])

    // Vérifier que la fiche existe
    const sheet = await AttendanceSheet.findOrFail(attendanceSheetId)

    // Vérifier l'autorisation
    if (user.role === 'professor' && sheet.professorId !== user.id) {
      return response.forbidden({
        message: 'You are not authorized to scan for this attendance sheet',
      })
    }

    // Trouver l'étudiant par QR code
    const student = await Student.findBy('qrCode', qrCode)
    if (!student) {
      return response.notFound({
        message: 'Invalid QR code',
      })
    }

    // Vérifier si déjà scanné
    const existing = await Attendance.query()
      .where('attendanceSheetId', attendanceSheetId)
      .where('studentId', student.id)
      .first()

    if (existing) {
      return response.conflict({
        message: 'Student already marked present',
        student: {
          id: student.id,
          fullName: student.fullName,
          studentNumber: student.studentNumber,
        },
      })
    }

    // Créer la présence
    const attendance = await Attendance.create({
      attendanceSheetId,
      studentId: student.id,
      scannedAt: DateTime.now(),
      status: 'present',
    })

    await attendance.load('student')

    return response.created({
      message: 'Attendance recorded successfully',
      attendance: {
        id: attendance.id,
        scannedAt: attendance.scannedAt,
        student: {
          id: student.id,
          fullName: student.fullName,
          studentNumber: student.studentNumber,
          class: student.class,
        },
      },
    })
  }

  /**
   * Liste des présences
   */
  async index({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const { attendanceSheetId } = request.qs()

    let query = Attendance.query()
      .preload('student')
      .preload('attendanceSheet', (sheetQuery) => {
        sheetQuery.preload('professor')
      })

    if (attendanceSheetId) {
      query.where('attendanceSheetId', attendanceSheetId)
    }

    // Si professeur, filtrer par ses fiches
    if (user.role === 'professor') {
      query.whereHas('attendanceSheet', (sheetQuery) => {
        sheetQuery.where('professorId', user.id)
      })
    }

    const attendances = await query.orderBy('scanned_at', 'desc')

    return response.ok({ attendances })
  }
}