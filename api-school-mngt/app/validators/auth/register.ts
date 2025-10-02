import vine from '@vinejs/vine'

export const registerValidator = vine.compile(
  vine.object({
    email: vine
      .string()
      .email()
      .normalizeEmail()
      .unique(async (db, value) => {
        const user = await db.from('users').where('email', value).first()
        return !user
      }),
    password: vine.string().minLength(6).maxLength(100),
    fullName: vine.string().minLength(3).maxLength(255).trim(),
    subject: vine.string().minLength(2).maxLength(100).trim().optional(),
  })
)