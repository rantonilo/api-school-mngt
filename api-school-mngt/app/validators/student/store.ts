import vine from '@vinejs/vine'

export const storeStudentValidator = vine.compile(
  vine.object({
    studentNumber: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .unique(async (db, value) => {
        const student = await db.from('students').where('student_number', value).first()
        return !student
      }),
    lastName: vine.string().trim().minLength(2).maxLength(255),
    firstName: vine.string().trim().minLength(2).maxLength(255),
    gender: vine.enum(['M', 'F', 'Autre']),
    birthDate: vine.date({ formats: ['YYYY-MM-DD', 'DD/MM/YYYY'] }),
    birthPlace: vine.string().trim().maxLength(255).optional(),
    address: vine.string().trim().maxLength(1000).optional(),
    email: vine.string().trim().email().maxLength(255),
    phone: vine.string().trim().minLength(8).maxLength(20),
    emergencyContactName: vine.string().trim().maxLength(255).optional(),
    emergencyContactPhone: vine.string().trim().minLength(8).maxLength(20).optional(),
    program: vine.string().trim().minLength(2).maxLength(100),
    level: vine.string().trim().minLength(2).maxLength(50),
    academicYear: vine.string().trim().regex(/^\d{4}$/), // Format: 2024
  })
)