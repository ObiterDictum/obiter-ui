import { CalendarBlank, CaretLeft, CaretRight } from '../icons'
import { useId, useRef, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn'

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]
const weekdayInitials = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export function parseDdMmYyyy(text: string): string | null {
  const match = text.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!match) return null
  const [, day, month, year] = match
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  if (
    date.getUTCDate() !== Number(day) ||
    date.getUTCMonth() !== Number(month) - 1
  ) {
    return null
  }
  return toIsoDate(date)
}

export function formatDdMmYyyy(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : ''
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

export function monthCells(year: number, month: number): Array<number | null> {
  const firstWeekday = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]
}

export interface DatePickerProps {
  label?: ReactNode
  value: string
  onChange: (iso: string) => void
  name?: string
  className?: string
  helperText?: ReactNode
}

export function DatePicker({
  label,
  value,
  onChange,
  name,
  className,
  helperText,
}: DatePickerProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const [draft, setDraft] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [visibleMonth, setVisibleMonth] = useState(() => monthOf(value))
  const text = draft ?? formatDdMmYyyy(value)
  const calendarId = `${id}-calendar`
  const calendarLabel = typeof label === 'string' ? `${label} date` : 'Date'

  function commit(nextText: string) {
    const iso = parseDdMmYyyy(nextText)
    if (iso !== null) onChange(iso)
    else if (nextText.trim() === '') onChange('')
    setDraft(null)
  }

  function pick(day: number) {
    const iso = toIsoDate(
      new Date(Date.UTC(visibleMonth.year, visibleMonth.month, day)),
    )
    onChange(iso)
    setDraft(null)
    setOpen(false)
    inputRef.current?.focus()
  }

  return (
    <div className={cn('ob-field', className)}>
      {label ? (
        <label htmlFor={id} className="ob-field__label">
          {label}
        </label>
      ) : null}
      <div className="ob-field__control">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="dd/mm/yyyy"
          value={text}
          aria-describedby={helperText ? `${id}-describe` : undefined}
          className="ob-input ob-datepicker-input"
          onChange={(event) => {
            setDraft(event.target.value)
            const iso = parseDdMmYyyy(event.target.value)
            if (iso !== null) onChange(iso)
          }}
          onBlur={(event) => commit(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit(event.currentTarget.value)
            }
            if (event.key === 'ArrowDown') {
              event.preventDefault()
              setOpen(true)
            }
          }}
        />
        <button
          ref={toggleRef}
          type="button"
          aria-label={`Choose ${calendarLabel}`}
          aria-expanded={open}
          aria-controls={calendarId}
          className="ob-datepicker-toggle"
          onClick={() => {
            setOpen((current) => {
              if (!current) setVisibleMonth(monthOf(value))
              return !current
            })
          }}
        >
          <CalendarBlank aria-hidden="true" size={14} />
        </button>
      </div>
      {open ? (
        <div
          id={calendarId}
          role="group"
          aria-label={`${calendarLabel} calendar`}
          className="ob-datepicker"
          onKeyDown={(event) => {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            setOpen(false)
            toggleRef.current?.focus()
          }}
        >
          <div className="ob-datepicker__head">
            <button
              type="button"
              aria-label="Previous month"
              className="ob-datepicker__nav"
              onClick={() =>
                setVisibleMonth((current) => shiftMonth(current, -1))
              }
            >
              <CaretLeft aria-hidden="true" size={14} />
            </button>
            <span aria-live="polite" className="ob-datepicker__month">
              {monthNames[visibleMonth.month]} {visibleMonth.year}
            </span>
            <button
              type="button"
              aria-label="Next month"
              className="ob-datepicker__nav"
              onClick={() =>
                setVisibleMonth((current) => shiftMonth(current, 1))
              }
            >
              <CaretRight aria-hidden="true" size={14} />
            </button>
          </div>
          <div className="ob-datepicker__grid">
            {weekdayInitials.map((initial, index) => (
              <span
                key={`${initial}-${index}`}
                aria-hidden="true"
                className="ob-datepicker__weekday"
              >
                {initial}
              </span>
            ))}
            {monthCells(visibleMonth.year, visibleMonth.month).map(
              (day, index) =>
                day === null ? (
                  <span key={`blank-${index}`} />
                ) : (
                  <button
                    key={day}
                    type="button"
                    aria-label={`${day} ${monthNames[visibleMonth.month]} ${visibleMonth.year}`}
                    aria-current={
                      isSelected(visibleMonth, day, value) ? 'date' : undefined
                    }
                    className="ob-datepicker__day"
                    onClick={() => pick(day)}
                  >
                    {day}
                  </button>
                ),
            )}
          </div>
        </div>
      ) : null}
      {helperText ? (
        <p id={`${id}-describe`} className="ob-field__hint">
          {helperText}
        </p>
      ) : null}
    </div>
  )
}

function monthOf(iso: string): { year: number; month: number } {
  const today = new Date()
  return iso
    ? { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 }
    : { year: today.getFullYear(), month: today.getMonth() }
}

function shiftMonth(current: { year: number; month: number }, by: number) {
  const date = new Date(Date.UTC(current.year, current.month + by, 1))
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() }
}

function isSelected(
  visible: { year: number; month: number },
  day: number,
  value: string,
) {
  return (
    value === toIsoDate(new Date(Date.UTC(visible.year, visible.month, day)))
  )
}
