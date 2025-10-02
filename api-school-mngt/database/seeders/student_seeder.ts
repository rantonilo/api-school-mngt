import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Student from '#models/student'
import { randomUUID } from 'node:crypto'

export default class extends BaseSeeder {
  async run() {
    const classes = ['L1 Info', 'L2 Info', 'L3 Info', 'M1 Info', 'M2 Info']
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
    ]

    const students = []

    for (let i = 1; i <= 50; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
      const classRoom = classes[Math.floor(Math.random() * classes.length)]

      students.push({
        studentNumber: `STU${String(i).padStart(4, '0')}`,
        fullName: `${firstName} ${lastName}`,
        class: classRoom,
        qrCode: randomUUID(),
      })
    }

    await Student.updateOrCreateMany('studentNumber', students)

    console.log('✅ Students seeded successfully')
  }
}