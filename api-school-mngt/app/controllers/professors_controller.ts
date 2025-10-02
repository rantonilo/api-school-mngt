import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class ProfessorsController {
  /**
   * Liste tous les professeurs
   */
  async index({ response }: HttpContext) {
    const professors = await User.query()
      .where('role', 'professor')
      .orderBy('full_name', 'asc')

    return response.ok({
      professors: professors.map((prof) => ({
        id: prof.id,
        email: prof.email,
        fullName: prof.fullName,
        subject: prof.subject,
        createdAt: prof.createdAt,
      })),
    })
  }

  /**
   * Créer un professeur (admin)
   */
  async store({ request, response }: HttpContext) {
    const data = request.only(['email', 'password', 'fullName', 'subject'])

    const professor = await User.create({
      ...data,
      role: 'professor',
    })

    return response.created({
      message: 'Professor created successfully',
      professor: {
        id: professor.id,
        email: professor.email,
        fullName: professor.fullName,
        subject: professor.subject,
      },
    })
  }

  /**
   * Afficher un professeur
   */
  async show({ params, response }: HttpContext) {
    const professor = await User.query()
      .where('id', params.id)
      .where('role', 'professor')
      .preload('attendanceSheets')
      .firstOrFail()

    return response.ok({
      professor: {
        id: professor.id,
        email: professor.email,
        fullName: professor.fullName,
        subject: professor.subject,
        createdAt: professor.createdAt,
        attendanceSheetsCount: professor.attendanceSheets.length,
      },
    })
  }

  /**
   * Mettre à jour un professeur
   */
  async update({ params, request, response }: HttpContext) {
    const professor = await User.query()
      .where('id', params.id)
      .where('role', 'professor')
      .firstOrFail()

    const data = request.only(['email', 'fullName', 'subject', 'password'])

    // Ne mettre à jour le mot de passe que s'il est fourni
    if (data.password) {
      professor.password = data.password
    }
    
    professor.email = data.email || professor.email
    professor.fullName = data.fullName || professor.fullName
    professor.subject = data.subject || professor.subject

    await professor.save()

    return response.ok({
      message: 'Professor updated successfully',
      professor: {
        id: professor.id,
        email: professor.email,
        fullName: professor.fullName,
        subject: professor.subject,
      },
    })
  }

  /**
   * Supprimer un professeur
   */
  async destroy({ params, response }: HttpContext) {
    const professor = await User.query()
      .where('id', params.id)
      .where('role', 'professor')
      .firstOrFail()

    await professor.delete()

    return response.ok({
      message: 'Professor deleted successfully',
    })
  }
}