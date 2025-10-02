import vine from '@vinejs/vine'

export const scanValidator = vine.compile(
  vine.object({
    qrCode: vine.string().uuid().trim(),
    attendanceSheetId: vine.number().positive(),
  })
)