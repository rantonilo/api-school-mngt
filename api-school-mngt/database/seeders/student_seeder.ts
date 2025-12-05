import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Student from '#models/student'
import { randomUUID } from 'node:crypto'
import { DateTime } from 'luxon'

export default class extends BaseSeeder {
  async run() {
    const firstNames = [
      'Rakoto',
      'Rabe',
      'Rasoa',
      'Andry',
      'Miora',
      'Nirina',
      'Fidy',
      'Hery',
      'Mamy',
      'Tiana',
      'Kanto',
      'Voahirana',
      'Narindra',
      'Lalaina',
      'Tahiry',
      'Njaka',
      'Haingo',
      'Volatiana',
      'Mendrika',
      'Faniry',
    ]

    const lastNames = [
      'Andrianina',
      'Rasolofo',
      'Rakotomavo',
      'Randria',
      'Rakotondrabe',
      'Razafindrakoto',
      'Andriamahery',
      'Randrianasolo',
      'Rabemananjara',
      'Rakotonirina',
      'Rajaonary',
      'Andriamanantena',
      'Rakotondrazaka',
      'Razafimandimby',
      'Raharison',
    ]

    const programs = [
      'Informatique',
      'Génie Civil',
      'Électronique',
      'Gestion',
      'Droit',
      'Médecine',
      'Architecture',
      'Mathématiques',
      'Physique',
      'Chimie',
    ]

    const levels = ['L1', 'L2', 'L3', 'M1', 'M2']

    const cities = [
      'Antananarivo',
      'Antsirabe',
      'Fianarantsoa',
      'Toamasina',
      'Mahajanga',
      'Toliara',
      'Antsiranana',
      'Ambositra',
      'Morondava',
      'Nosy Be',
    ]

    const addresses = [
      'Lot IVA 23 Ambohipo',
      'Lot II J 45 Behoririka',
      'Lot III K 12 Analakely',
      'Lot V M 67 Ankorondrano',
      'Lot VI N 34 Ivato',
      'Lot VII P 89 Ampasampito',
      'Lot VIII Q 56 Anosy',
      'Lot IX R 23 Andohalo',
      'Lot X S 78 Tsimbazaza',
      'Lot XI T 45 Faravohitra',
    ]

    const students = []

    for (let i = 1; i <= 100; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
      const gender = Math.random() > 0.5 ? 'M' : 'F'
      const program = programs[Math.floor(Math.random() * programs.length)]
      const level = levels[Math.floor(Math.random() * levels.length)]
      const city = cities[Math.floor(Math.random() * cities.length)]
      const address = addresses[Math.floor(Math.random() * addresses.length)]

      // Générer une date de naissance (entre 18 et 30 ans)
      const age = 18 + Math.floor(Math.random() * 12)
      const birthDate = DateTime.now().minus({ years: age, days: Math.floor(Math.random() * 365) })

      students.push({
        studentNumber: `ETU${String(i).padStart(4, '0')}`,
        lastName: lastName,
        firstName: firstName,
        gender: gender,
        birthDate: birthDate.toSQLDate()!,
        birthPlace: city,
        address: `${address}, ${city}`,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@student.school.mg`, // ← Ajout de {i} pour éviter doublons email
        phone: `+261 ${30 + Math.floor(Math.random() * 10)} ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 90 + 10)}`,
        emergencyContactName: `Contact ${lastName}`,
        emergencyContactPhone: `+261 32 ${Math.floor(Math.random() * 90 + 10)} ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(Math.random() * 90 + 10)}`,
        program: program,
        level: level,
        academicYear: '2024',
        qrCode: randomUUID(),
      })
    }

    // ✅ Utiliser updateOrCreateMany au lieu de createMany + as any 
    await Student.updateOrCreateMany('studentNumber', students as any)

    console.log('✅ 100 étudiants créés/mis à jour avec succès')
  }
}