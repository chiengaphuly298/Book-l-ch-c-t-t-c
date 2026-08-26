const HO_CHI_MINH_OFFSET_MINUTES = 7 * 60

export const localClockMinutes = (value: Date): number => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(value)
  const hours = Number(parts.find((part) => part.type === 'hour')?.value ?? 0)
  const minutes = Number(parts.find((part) => part.type === 'minute')?.value ?? 0)
  return hours * 60 + minutes
}

export const localDateTimeToUtc = (date: string, time: string): Date => {
  // Lịch làm việc lưu theo giờ VN; quy đổi sang UTC trước khi so sánh với timestamptz.
  const localClockAsUtc = new Date(`${date}T${time}Z`)
  return new Date(localClockAsUtc.getTime() - HO_CHI_MINH_OFFSET_MINUTES * 60_000)
}
