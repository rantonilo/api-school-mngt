import vine from '@vinejs/vine'

export const storeStudentValidator = vine.compile(
  vine.object({
    studentNumber: vine
      .string()
      .minLength(3)
      .maxLength(50)
      .trim()
      .unique(async (db, value) => {
        const student = await db.from('students').where('student_number', value).first()
        return !student
      }),
    fullName: vine.string().minLength(3).maxLength(255).trim(),
    class: vine.string().minLength(2).maxLength(100).trim(),
  })
)