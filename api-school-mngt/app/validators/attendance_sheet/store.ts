import vine from '@vinejs/vine'

export const storeAttendanceSheetValidator = vine.compile(
  vine.object({
    subject: vine.string().minLength(2).maxLength(100).trim(),
    class: vine.string().minLength(2).maxLength(100).trim(),
    date: vine.date({ formats: ['YYYY-MM-DD', 'ISO'] }),
    startTime: vine.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/),
    endTime: vine
      .string()
      .regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/)
      .optional(),
  })
)