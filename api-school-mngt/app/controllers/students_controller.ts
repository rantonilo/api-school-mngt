import type { HttpContext } from '@adonisjs/core/http'
import Student from '#models/student'
import QRCode from 'qrcode'
import { randomUUID } from 'node:crypto'

export default class StudentsController {
  /**
   * Liste tous les étudiants
   */
  async index({ response }: HttpContext) {
    const students = await Student.query().orderBy('full_name', 'asc')

    return response.ok({ students })
  }

  /**
   * Créer un nouvel étudiant
   */
  async store({ request, response }: HttpContext) {
    const data = request.only(['studentNumber', 'fullName', 'class'])

    // Générer un QR code unique
    const qrCode = randomUUID()

    const student = await Student.create({
      ...data,
      qrCode,
    })

    return response.created({
      message: 'Student created successfully',
      student,
    })
  }

  /**
   * Afficher un étudiant
   */
  async show({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)

    return response.ok({ student })
  }

  /**
   * Mettre à jour un étudiant
   */
  async update({ params, request, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)
    const data = request.only(['studentNumber', 'fullName', 'class'])

    student.merge(data)
    await student.save()

    return response.ok({
      message: 'Student updated successfully',
      student,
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
   * Générer un nouveau QR code pour un étudiant
   */
  async generateQr({ params, response }: HttpContext) {
    const student = await Student.findOrFail(params.id)

    // Générer un nouveau QR code unique
    const qrCode = randomUUID()
    student.qrCode = qrCode
    await student.save()

    // Générer l'image QR code en base64
    const qrImage = await QRCode.toDataURL(qrCode, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300,
    })

    return response.ok({
      message: 'QR code generated successfully',
      student,
      qrImage,
    })
  }
}