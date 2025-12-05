import type { HttpContext } from '@adonisjs/core/http'
import Student from '#models/student'
import QRCode from 'qrcode'
import { randomUUID } from 'node:crypto'
import { storeStudentValidator } from '#validators/student/store'
import { updateStudentValidator } from '#validators/student/update_validator'
import { DateTime } from 'luxon'

export default class StudentsController {
  /**
   * Liste tous les étudiants
   */
  async index({ response }: HttpContext) {
    const students = await Student.query().orderBy('last_name', 'asc')

    return response.ok({
      students: students.map((student) => ({
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
        lastName: student.lastName,
        firstName: student.firstName,
        gender: student.gender,
        birthDate: student.birthDate.toFormat('yyyy-MM-dd'),
        email: student.email,
        phone: student.phone,
        program: student.program,
        level: student.level,
        academicYear: student.academicYear,
        createdAt: student.createdAt,
      })),
    })
  }

  /**
   * Créer un nouvel étudiant
   */
  async store({ request, response }: HttpContext) {
    const data = await request.validateUsing(storeStudentValidator)

    // Générer UUID pour QR code
    const qrCode = randomUUID()

    // Convertir la date si nécessaire
    let birthDate: DateTime
    if (typeof data.birthDate === 'string') {
      birthDate = DateTime.fromFormat(data.birthDate, 'yyyy-MM-dd')
    } else {
      birthDate = DateTime.fromJSDate(data.birthDate)
    }

    const student = await Student.create({
      studentNumber: data.studentNumber,
      lastName: data.lastName,
      firstName: data.firstName,
      gender: data.gender,
      birthDate: birthDate,
      birthPlace: data.birthPlace || null,
      address: data.address || null,
      email: data.email,
      phone: data.phone,
      emergencyContactName: data.emergencyContactName || null,
      emergencyContactPhone: data.emergencyContactPhone || null,
      program: data.program,
      level: data.level,
      academicYear: data.academicYear,
      qrCode: qrCode,
    })

    // Générer l'image QR code
    const qrImage = await QRCode.toDataURL(qrCode, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
    })

    return response.created({
      message: 'Student created successfully',
      student: {
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
        lastName: student.lastName,
        firstName: student.firstName,
        gender: student.gender,
        birthDate: student.birthDate.toFormat('yyyy-MM-dd'),
        email: student.email,
        phone: student.phone,
        program: student.program,
        level: student.level,
        academicYear: student.academicYear,
        qrCode: student.qrCode,
      },
      qrImage: qrImage,
    })
  }

  /**
   * Afficher un étudiant
   */
  async show({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)

    return response.ok({
      student: {
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
        lastName: student.lastName,
        firstName: student.firstName,
        gender: student.gender,
        birthDate: student.birthDate.toFormat('yyyy-MM-dd'),
        birthPlace: student.birthPlace,
        address: student.address,
        email: student.email,
        phone: student.phone,
        emergencyContactName: student.emergencyContactName,
        emergencyContactPhone: student.emergencyContactPhone,
        program: student.program,
        level: student.level,
        academicYear: student.academicYear,
        qrCode: student.qrCode,
        createdAt: student.createdAt,
      },
    })
  }

  /**
   * Mettre à jour un étudiant
   */
  async update({ params, request, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)
    const data = await request.validateUsing(updateStudentValidator)

    // Mettre à jour uniquement les champs fournis
    if (data.studentNumber) student.studentNumber = data.studentNumber
    if (data.lastName) student.lastName = data.lastName
    if (data.firstName) student.firstName = data.firstName
    if (data.gender) student.gender = data.gender
    if (data.birthDate) {
      student.birthDate =
        typeof data.birthDate === 'string'
          ? DateTime.fromFormat(data.birthDate, 'yyyy-MM-dd')
          : DateTime.fromJSDate(data.birthDate)
    }
    if (data.birthPlace !== undefined) student.birthPlace = data.birthPlace
    if (data.address !== undefined) student.address = data.address
    if (data.email) student.email = data.email
    if (data.phone) student.phone = data.phone
    if (data.emergencyContactName !== undefined)
      student.emergencyContactName = data.emergencyContactName
    if (data.emergencyContactPhone !== undefined)
      student.emergencyContactPhone = data.emergencyContactPhone
    if (data.program) student.program = data.program
    if (data.level) student.level = data.level
    if (data.academicYear) student.academicYear = data.academicYear

    await student.save()

    return response.ok({
      message: 'Student updated successfully',
      student: {
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
        lastName: student.lastName,
        firstName: student.firstName,
        email: student.email,
        phone: student.phone,
        program: student.program,
        level: student.level,
      },
    })
  }

  /**
   * Supprimer un étudiant
   */
  async destroy({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)
    await student.delete()

    return response.ok({
      message: 'Student deleted successfully',
    })
  }

  /**
   * Obtenir l'image QR code d'un étudiant
   */
  async getQrImage({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)

    const qrImage = await QRCode.toDataURL(student.qrCode, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
    })

    return response.ok({
      student: {
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
        lastName: student.lastName,
        firstName: student.firstName,
        program: student.program,
        level: student.level,
      },
      qrCode: student.qrCode,
      qrImage: qrImage,
    })
  }

  /**
   * Générer/Régénérer un QR code
   */
  async generateQr({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)

    const qrCode = randomUUID()
    student.qrCode = qrCode
    await student.save()

    const qrImage = await QRCode.toDataURL(qrCode, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
      margin: 2,
    })

    return response.ok({
      message: 'QR code generated successfully',
      student: {
        id: student.id,
        studentNumber: student.studentNumber,
        fullName: student.fullName,
      },
      qrCode: qrCode,
      qrImage: qrImage,
    })
  }

  /**
   * Export de tous les QR codes
   */
  async exportAllQrCodes({ request, response }: HttpContext) {
    const { programFilter, levelFilter } = request.qs()

    let query = Student.query().orderBy('last_name', 'asc')

    if (programFilter) {
      query.where('program', programFilter)
    }

    if (levelFilter) {
      query.where('level', levelFilter)
    }

    const students = await query.exec()

    const studentsWithQr = await Promise.all(
      students.map(async (student) => {
        const qrImage = await QRCode.toDataURL(student.qrCode, {
          errorCorrectionLevel: 'H',
          type: 'image/png',
          width: 300,
          margin: 2,
        })

        return {
          id: student.id,
          studentNumber: student.studentNumber,
          fullName: student.fullName,
          program: student.program,
          level: student.level,
          qrCode: student.qrCode,
          qrImage: qrImage,
        }
      })
    )

    return response.ok({
      total: studentsWithQr.length,
      students: studentsWithQr,
    })
  }
}