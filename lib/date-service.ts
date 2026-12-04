const S_MS = 1000
const M_MS = 60 * S_MS
const H_MS = 60 * M_MS
const DAY_MS = 24 * H_MS

// Asia/Ho_Chi_Minh is permanently UTC+07:00 (no DST)
const HCM_OFFSET_MS = 7 * H_MS

const START_DATE = new Date('2023-08-30T20:30:00+07:00')

export function getTotalDays(now: Date = new Date()) {
  return Math.floor((now.getTime() - START_DATE.getTime()) / DAY_MS)
}

function toHcmShiftedDate(date: Date) {
  return new Date(date.getTime() + HCM_OFFSET_MS)
}

function ceilMonthHcmMs(hcmDate: Date) {
  return (
    Date.UTC(
      hcmDate.getUTCFullYear(),
      hcmDate.getUTCMonth() + 1,
      1,
      0,
      0,
      0,
      0,
    ) - 1
  )
}

function floorMonthHcmMs(hcmDate: Date) {
  return Date.UTC(hcmDate.getUTCFullYear(), hcmDate.getUTCMonth(), 1, 0, 0, 0, 0)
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
    return [0, 0, 0, 0, 0, 0]
  }

  if (
    hcmNow.getUTCFullYear() === hcmStart.getUTCFullYear() &&
    hcmNow.getUTCMonth() === hcmStart.getUTCMonth()
  ) {
    const [days, hours, minutes, seconds] = splitDuration(nowMs - startMs)
    return [0, 0, days, hours, minutes, seconds]
  }

  const aMs = ceilMonthHcmMs(hcmStart)
  const bMs = floorMonthHcmMs(hcmNow)

  let totalMonths =
    (hcmNow.getUTCFullYear() - hcmStart.getUTCFullYear()) * 12 +
    (hcmNow.getUTCMonth() - (hcmStart.getUTCMonth() + 1))

  const startRemainder = aMs - startMs
  let diffMs: number

  if (hcmNow.getUTCDate() >= hcmStart.getUTCDate()) {
    totalMonths += 1
    const startDateInCurrentMonthMs = Date.UTC(
      hcmNow.getUTCFullYear(),
      hcmNow.getUTCMonth(),
      hcmStart.getUTCDate(),
      0,
      0,
      0,
      0,
    )
    diffMs = startRemainder + (nowMs - startDateInCurrentMonthMs)
  } else {
    diffMs = startRemainder + (nowMs - bMs)
  }

  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const [days, hours, minutes, seconds] = splitDuration(diffMs)
  return [years, months, days, hours, minutes, seconds]
}
