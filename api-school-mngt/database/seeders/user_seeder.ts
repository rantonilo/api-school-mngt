import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'

export default class extends BaseSeeder {
  async run() {
    // Créer un admin
    await User.updateOrCreate(
      { email: 'admin@school.com' },
      {
        email: 'admin@school.com',
        password: 'password123',
        fullName: 'Administrateur Principal',
        role: 'admin',
        subject: null,
      }
    )

    // Créer des professeurs
    await User.updateOrCreateMany('email', [
      {
        email: 'prof.math@school.com',
        password: 'password123',
        fullName: 'Jean Dupont',
        role: 'professor',
        subject: 'Mathématiques',
      },
      {
        email: 'prof.physique@school.com',
        password: 'password123',
        fullName: 'Marie Martin',
        role: 'professor',
        subject: 'Physique',
      },
      {
        email: 'prof.info@school.com',
        password: 'password123',
        fullName: 'Pierre Durand',
        role: 'professor',
        subject: 'Informatique',
      },
      {
        email: 'prof.anglais@school.com',
        password: 'password123',
        fullName: 'Sophie Bernard',
        role: 'professor',
        subject: 'Anglais',
      },
    ])

    console.log('✅ Users seeded successfully')
  }
}