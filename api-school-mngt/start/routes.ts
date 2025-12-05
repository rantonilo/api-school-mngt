import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// Route de test
router.get('/', async () => {
  return {
    message: 'API de gestion de présence scolaire',
    version: '1.0.0',
    status: 'online',
  }
})

// ============================================
// Routes publiques (sans authentification)
// ============================================
router.group(() => {
  // Authentification
  router.post('/register', '#controllers/auth_controller.register')
  router.post('/login', '#controllers/auth_controller.login')
}).prefix('/api/auth')

// ============================================
// Routes protégées (nécessitent un token)
// ============================================
router.group(() => {
  // Profil utilisateur
  router.group(() => {
    router.get('/me', '#controllers/auth_controller.me')
    router.post('/logout', '#controllers/auth_controller.logout')
  }).prefix('/auth')

  // ============================================
  // Routes PROFESSEUR & ADMIN
  // ============================================
  router.group(() => {
    // Fiches de présence
    router.get('/attendance-sheets', '#controllers/attendance_sheets_controller.index')
    router.post('/attendance-sheets', '#controllers/attendance_sheets_controller.store')
    router.get('/attendance-sheets/:id', '#controllers/attendance_sheets_controller.show')

    // Scanner QR et consulter présences
    router.post('/attendances/scan', '#controllers/attendances_controller.scan')
    router.get('/attendances', '#controllers/attendances_controller.index')

    // Consultation des étudiants (lecture seule pour professeurs)
    router.get('/students', '#controllers/students_controller.index')
    router.get('/students/:id', '#controllers/students_controller.show')
  })

  // ============================================
  // Routes ADMIN UNIQUEMENT
  // ============================================
  router.group(() => {
    // Gestion des étudiants (création, modification, suppression)
    router.post('/students', '#controllers/students_controller.store')
    router.put('/students/:id', '#controllers/students_controller.update')
    router.patch('/students/:id', '#controllers/students_controller.update')
    router.delete('/students/:id', '#controllers/students_controller.destroy')

    // Générer/Régénérer QR code
    router.post('/students/:id/qr-code', '#controllers/students_controller.generateQr')

    // Gestion des professeurs
    router.get('/professors', '#controllers/professors_controller.index')
    router.post('/professors', '#controllers/professors_controller.store')
    router.get('/professors/:id', '#controllers/professors_controller.show')
    router.put('/professors/:id', '#controllers/professors_controller.update')
    router.delete('/professors/:id', '#controllers/professors_controller.destroy')

    // Rapports et exports
    router.get('/reports/attendances', '#controllers/reports_controller.index')
    router.get('/reports/export', '#controllers/reports_controller.export')
  }).middleware(middleware.role({ roles: ['admin'] }))

}).prefix('/api').middleware(middleware.auth())