import React, { useEffect, useState } from 'react'
import NepaliDate from 'nepali-datetime'

import YearSelector from '../core/YearMonthSelector/YearSelector'
import MonthSelector from '../core/YearMonthSelector/MonthSelector'
import {
  DEFAULT_LOCALE,
  LOCALE_NE,
  MAX_NEPALI_YEAR,
  MIN_NEPALI_YEAR,
  NEPALI_MONTHS_EN,
  NEPALI_MONTHS_NE,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_SHORT_NE,
} from '../../constants'
import {
  getCalendarTableArray,
  moveCalendarFocus,
  shiftMonth,
} from '../../utils/calendar'
import classNames from '../../utils/classNames'
import type { Locale } from '../../types'

import styles from './NepaliCalendar.module.scss'
import { nepaliNumber } from '../../utils/nepaliNumber'

export interface INepaliCalendarProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  selectedNepaliDate?: NepaliDate | null
  onDateSelect?: ((nepaliDate: NepaliDate) => void) | null
  locale?: Locale
}

const NepaliCalendar: React.FC<INepaliCalendarProps> = ({
  selectedNepaliDate,
  onDateSelect = null,
  locale = DEFAULT_LOCALE,
  autoFocus = false,
}) => {
  const now = new NepaliDate()
  const weekDays = locale === LOCALE_NE ? WEEKDAYS_SHORT_NE : WEEKDAYS_SHORT_EN
  const [focusedDay, setFocusedDay] = useState<number | null>(null)
  const dayRef = React.useRef<HTMLButtonElement>(null)

  const [selectedYear, setSelectedYear] = useState(now.getYear())
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth())

  useEffect(() => {
    const date = selectedNepaliDate ?? (autoFocus ? new NepaliDate() : null)
    if (date) {
      setSelectedYear(date.getYear())
      setSelectedMonth(date.getMonth())
    }
    setFocusedDay(autoFocus && date ? date.getDate() : null)
  }, [autoFocus, selectedNepaliDate])

  const inView = (date: NepaliDate) =>
    date.getYear() === selectedYear && date.getMonth() === selectedMonth
  const selectedDay =
    selectedNepaliDate && inView(selectedNepaliDate)
      ? selectedNepaliDate.getDate()
      : null
  const currentDay = inView(now) ? now.getDate() : null
  const tabStop = focusedDay ?? selectedDay ?? currentDay ?? 1

  useEffect(() => {
    if (focusedDay !== null) {
      dayRef.current?.focus()
    }
  }, [focusedDay, selectedYear, selectedMonth])

  const showMonth = (year: number, month: number, day: number | null = null) => {
    setSelectedYear(year)
    setSelectedMonth(month)
    setFocusedDay(day)
  }

  const changeMonth = (step: -1 | 1) => {
    const { year, month } = shiftMonth(selectedYear, selectedMonth, step)
    showMonth(year, month)
  }

  const handleDayKey = (event: React.KeyboardEvent, day: number, weekday: number) => {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -weekday,
      End: 6 - weekday,
    }
    const page = event.key === 'PageUp' || event.key === 'PageDown'
    if (
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      (!page && !(event.key in steps))
    ) {
      return
    }
    event.preventDefault()
    const offset = page
      ? (event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1)
      : steps[event.key]
    const target = moveCalendarFocus(
      selectedYear,
      selectedMonth,
      day,
      offset,
      page ? 'months' : 'days'
    )
    if (target) {
      showMonth(target.year, target.month, target.date)
    }
  }

  const selectToday = () => {
    const currentDate = new NepaliDate()
    showMonth(currentDate.getYear(), currentDate.getMonth())
    onDateSelect?.(currentDate)
  }

  const calendarArray = getCalendarTableArray(selectedYear, selectedMonth)
  const cellClass = classNames('ndt-calendar-cell', styles.calendarCell)
  const monthName = (locale === LOCALE_NE ? NEPALI_MONTHS_NE : NEPALI_MONTHS_EN)[
    selectedMonth
  ]
  const yearLabel = locale === LOCALE_NE ? nepaliNumber(selectedYear) : selectedYear

  return (
    <div className="ndt-calendar" lang={locale}>
      <div className={`ndt-calendar-controls ${styles.calendarControls}`}>
        <button
          type="button"
          className={`ndt-prev ${styles.control}`}
          aria-label={locale === LOCALE_NE ? 'अघिल्लो महिना' : 'Previous month'}
          disabled={selectedYear === MIN_NEPALI_YEAR && selectedMonth === 0}
          onClick={() => changeMonth(-1)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.4"
              d="M16.283 18.907L9.6 12l6.683-5.438"
            />
          </svg>
        </button>
        <button
          type="button"
          className={`ndt-today ${styles.control}`}
          aria-label={locale === LOCALE_NE ? 'आज' : 'Today'}
          onClick={selectToday}
        >
          <svg aria-hidden="true" fill="currentColor" viewBox="0 0 1024 1024">
            <path d="M946.5 505L534.6 93.4a31.93 31.93 0 0 0-45.2 0L77.5 505c-12 12-18.8 28.3-18.8 45.3 0 35.3 28.7 64 64 64h43.4V908c0 17.7 14.3 32 32 32H448V716h112v224h265.9c17.7 0 32-14.3 32-32V614.3h43.4c17 0 33.3-6.7 45.3-18.8 24.9-25 24.9-65.5-.1-90.5z" />
          </svg>
        </button>
        <div>
          <YearSelector
            selectedYear={selectedYear}
            onChange={year => showMonth(year, selectedMonth)}
            locale={locale}
          />
          <MonthSelector
            selectedMonth={selectedMonth}
            onChange={month => showMonth(selectedYear, month)}
            locale={locale}
          />
        </div>
        <button
          type="button"
          className={`ndt-next ${styles.control}`}
          aria-label={locale === LOCALE_NE ? 'अर्को महिना' : 'Next month'}
          disabled={selectedYear === MAX_NEPALI_YEAR && selectedMonth === 11}
          onClick={() => changeMonth(1)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              transform="rotate(180 12 12)"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.4"
              d="M16.283 18.907L9.6 12l6.683-5.438"
            />
          </svg>
        </button>
      </div>
      <div className={`ndt-calendar-container ${styles.calendarContainer}`}>
        <div className={`ndt-calendar-grid ${styles.calendarGrid}`}>
          {weekDays.map(weekShort => (
            <div
              key={weekShort}
              className={classNames(
                'ndt-calendar-cell-header',
                styles.calendarCellHeader,
                styles.calendarCell
              )}
            >
              {weekShort}
            </div>
          ))}
        </div>
        <div className={`ndt-calendar-grid ${styles.calendarGrid}`}>
          {calendarArray.map(cell => {
            const { date, index } = cell
            const label = date && locale === LOCALE_NE ? nepaliNumber(date) : date
            if (!cell.active || !date) {
              return (
                <div
                  key={index}
                  aria-hidden="true"
                  className={classNames(cellClass, styles.calendarCellInactive)}
                >
                  {label}
                </div>
              )
            }
            const selected = date === selectedDay
            const current = date === currentDay
            return (
              <button
                type="button"
                key={index}
                ref={date === tabStop ? dayRef : undefined}
                tabIndex={date === tabStop ? 0 : -1}
                aria-label={`${label} ${monthName} ${yearLabel}`}
                aria-pressed={selected}
                aria-current={current ? 'date' : undefined}
                onClick={() =>
                  onDateSelect?.(new NepaliDate(selectedYear, selectedMonth, date))
                }
                onKeyDown={event => handleDayKey(event, date, index % 7)}
                className={classNames(
                  cellClass,
                  selected &&
                    classNames(
                      'ndt-calendar-cell-selected',
                      styles.calendarCellSelected
                    ),
                  current &&
                    classNames('ndt-calendar-cell-current', styles.calendarCellCurrent)
                )}
              >
                {label}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default NepaliCalendar
