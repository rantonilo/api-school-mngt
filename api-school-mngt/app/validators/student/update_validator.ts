import vine from '@vinejs/vine'

export const updateStudentValidator = vine.compile(
  vine.object({
    studentNumber: vine.string().trim().minLength(3).maxLength(50).optional(),
    lastName: vine.string().trim().minLength(2).maxLength(255).optional(),
    firstName: vine.string().trim().minLength(2).maxLength(255).optional(),
    gender: vine.enum(['M', 'F', 'Autre']).optional(),
    birthDate: vine.date({ formats: ['YYYY-MM-DD', 'DD/MM/YYYY'] }).optional(),
    birthPlace: vine.string().trim().maxLength(255).optional(),
    address: vine.string().trim().maxLength(1000).optional(),
    email: vine.string().trim().email().maxLength(255).optional(),
    phone: vine.string().trim().minLength(8).maxLength(20).optional(),
    emergencyContactName: vine.string().trim().maxLength(255).optional(),
    emergencyContactPhone: vine.string().trim().minLength(8).maxLength(20).optional(),
    program: vine.string().trim().minLength(2).maxLength(100).optional(),
    level: vine.string().trim().minLength(2).maxLength(50).optional(),
    academicYear: vine.string().trim().regex(/^\d{4}$/).optional(),
  })
)