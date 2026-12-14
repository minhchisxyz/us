'use client'

import {useEffect, useState} from "react";
import {getTimeDifference, getTotalDays} from "@/lib/date-service";

function pluralize(value: number, singular: string, plural: string) {
  return `${value} ${value === 1 ? singular : plural}`
}

export default function ElapsedTime() {
  const [elapsed, setElapsed] = useState<[string, string] | null>(null)
  const [showYear, setShowYear] = useState(true)

  useEffect(() => {
    function formatDiff(): [string, string] {
      const [years, months, days, hours, minutes, seconds] = getTimeDifference()
      const parts: string[] = []
      if (showYear) {
        parts.push(pluralize(years, 'year', 'years'))
        parts.push(pluralize(months, 'month', 'months'))
      } else {
        const totalMonths = years * 12 + months
        parts.push(pluralize(totalMonths, 'month', 'months'))
      }
      parts.push(pluralize(days, 'day', 'days'))
      parts.push(
        `${hours.toString().padStart(2, '0')}h`,
        `${minutes.toString().padStart(2, '0')}m`,
        `${seconds.toString().padStart(2, '0')}s`,
      )
      const splitIndex = showYear ? 3 : 2
      return [parts.slice(0, splitIndex).join(' '), parts.slice(splitIndex).join(' ')]
    }

    function tick() {
      setElapsed(formatDiff())
    }

    function updateMeta() {
      const timeDiff = getTotalDays()
      document.title = `Been ${pluralize(timeDiff, 'day', 'days')} together`
    }

    tick()
    updateMeta()
    const id1 = setInterval(updateMeta, 1000 * 60)
    const id2 = setInterval(tick, 100)
    return () => {
      clearInterval(id1)
      clearInterval(id2)
    }
  }, [showYear])

  return (
    <div
      className="text-center flex flex-col justify-center hover:cursor-pointer select-none min-h-14 md:min-h-9"
      onClick={() => setShowYear(!showYear)}
    >
      {elapsed ? (
        <>
          <span className="hidden md:block text-3xl">
            {elapsed[0]}, {elapsed[1]}
          </span>
          <span className="md:hidden text-xl">
            {elapsed[0]}
          </span>
          <span className="md:hidden text-xl">
            {elapsed[1]}
          </span>
        </>
      ) : null}
    </div>
  )
}
