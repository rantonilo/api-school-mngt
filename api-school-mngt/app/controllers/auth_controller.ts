import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class AuthController {
  /**
   * Inscription (uniquement pour les professeurs)
   */
  async register({ request, response }: HttpContext) {
    const data = request.only(['email', 'password', 'fullName', 'subject'])

    // Par défaut, les inscriptions créent des professeurs
    const user = await User.create({
      ...data,
      role: 'professor',
    })

    const token = await User.accessTokens.create(user)

    return response.created({
      message: 'Registration successful',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        subject: user.subject,
      },
      token: token.value!.release(),
    })
  }

  /**
   * Connexion
   */
  async login({ request, response }: HttpContext) {
    const { email, password } = request.only(['email', 'password'])

    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)

    return response.ok({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        subject: user.subject,
      },
      token: token.value!.release(),
    })
  }

  /**
   * Récupérer le profil de l'utilisateur connecté
   */
  async me({ auth, response }: HttpContext) {
    const user = auth.user!

    return response.ok({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        subject: user.subject,
      },
    })
  }

  /**
   * Déconnexion
   */
  async logout({ auth, response }: HttpContext) {
    const user = auth.user!
    await User.accessTokens.delete(user, user.currentAccessToken.identifier)

    return response.ok({
      message: 'Logout successful',
    })
  }
}