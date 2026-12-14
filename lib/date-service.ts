const S_MS = 1000
const M_MS = 60 * S_MS
const H_MS = 60 * M_MS
const DAY_MS = 24 * H_MS

// Asia/Ho_Chi_Minh is permanently UTC+07:00 (no DST)
export const HCM_TIMEZONE = 'Asia/Ho_Chi_Minh'
const HCM_OFFSET_MS = 7 * H_MS

export const START_DATE = new Date('2023-08-30T20:30:00+07:00')

export function getTotalDays(
  now: Date = new Date(),
  start: Date = START_DATE,
) {
  return Math.floor(Math.max(0, now.getTime() - start.getTime()) / DAY_MS)
}

function toHcmShiftedDate(date: Date) {
  return new Date(date.getTime() + HCM_OFFSET_MS)
}

function getDaysInMonthUtc(year: number, month: number) {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
}

function addMonthsHcmMs(hcmStart: Date, monthsToAdd: number) {
  const rawMonth = hcmStart.getUTCMonth() + monthsToAdd
  const year = hcmStart.getUTCFullYear() + Math.floor(rawMonth / 12)
  const month = ((rawMonth % 12) + 12) % 12
  const day = Math.min(hcmStart.getUTCDate(), getDaysInMonthUtc(year, month))

  return Date.UTC(
    year,
    month,
    day,
    hcmStart.getUTCHours(),
    hcmStart.getUTCMinutes(),
    hcmStart.getUTCSeconds(),
    hcmStart.getUTCMilliseconds(),
  )
}

function splitDuration(ms: number) {
  let diff = Math.max(0, ms)
  const days = Math.floor(diff / DAY_MS)
  diff -= days * DAY_MS
  const hours = Math.floor(diff / H_MS)
  diff -= hours * H_MS
  const minutes = Math.floor(diff / M_MS)
  diff -= minutes * M_MS
  const seconds = Math.floor(diff / S_MS)
  return [days, hours, minutes, seconds] as const
}

export function getTimeDifference(
  now: Date = new Date(),
  start: Date = START_DATE,
) {
  const hcmNow = toHcmShiftedDate(now)
  const hcmStart = toHcmShiftedDate(start)
  const nowMs = hcmNow.getTime()
  const startMs = hcmStart.getTime()

  if (nowMs <= startMs) {
    return [0, 0, 0, 0, 0, 0] as const
  }

  let totalMonths =
    (hcmNow.getUTCFullYear() - hcmStart.getUTCFullYear()) * 12 +
    (hcmNow.getUTCMonth() - hcmStart.getUTCMonth())

  let anchorMs = addMonthsHcmMs(hcmStart, totalMonths)
  if (anchorMs > nowMs) {
    totalMonths -= 1
    anchorMs = addMonthsHcmMs(hcmStart, totalMonths)
  }

  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const [days, hours, minutes, seconds] = splitDuration(nowMs - anchorMs)

  return [years, months, days, hours, minutes, seconds] as const
}
