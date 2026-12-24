import React, { useState, ReactElement, useRef } from 'react'
import NepaliCalendar from '../NepaliCalendar'
import Popover from '../core/Popover'
import NepaliDate from 'nepali-datetime'
import { DEFAULT_LOCALE } from '../../constants'
import type { Locale } from '../../types'
import classNames from '../../utils/classNames'
import NepaliDateInput from '../core/NepaliDateInput'
import { formatNepaliDate, getNepaliDateOrNull } from '../../utils/nepaliDate'

interface INepaliDatePickerProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value?: string
  format?: string
  inputElement?: ReactElement | null
  locale?: Locale
  onDateSelect?: ((value: string, nepaliDate: NepaliDate | null) => void) | null
}

const NepaliDatePicker: React.FC<INepaliDatePickerProps> = ({
  value = '',
  format = 'YYYY-MM-DD',
  inputElement,
  onDateSelect,
  locale = DEFAULT_LOCALE,
  ...rest
}) => {
  const dialogId = React.useId()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [popup, setPopup] = useState<'open' | 'keyboard' | null>(null)
  const movingToCalendar = useRef(false)

  // The calendar may have focus when a form disables its date field.
  const custom: React.InputHTMLAttributes<HTMLInputElement> = inputElement?.props ?? {}
  if (popup && (rest.disabled ?? custom.disabled)) {
    setPopup(null)
  }

  const initialInput = () => ({
    sourceValue: value,
    format,
    locale,
    text: value,
    date: getNepaliDateOrNull(value, format, locale),
  })
  const [input, setInput] = useState(initialInput)
  // Keep partial edits until the parent changes the value or its interpretation.
  // Reset before committing the DOM so the form never reads the previous value.
  if (
    input.sourceValue !== value ||
    input.format !== format ||
    input.locale !== locale
  ) {
    setInput(initialInput())
  }

  const updateInput = (text: string, date: NepaliDate | null) => {
    setInput({ ...input, text, date })
    if (date || text === '') {
      onDateSelect?.(text, date)
    }
  }

  const dismissCalendar = () => {
    if (popup === 'keyboard') {
      inputRef.current?.focus()
    }
    setPopup(null)
  }

  // Normalize short dates and clear invalid text for native required validation.
  // Enter and blur can both run, so only report a change once.
  const reformatInputValue = () => {
    const formattedValue = input.date
      ? formatNepaliDate(input.date, format, locale)
      : ''
    if (formattedValue !== input.text) {
      updateInput(formattedValue, input.date)
    }
  }

  const handleDateSelect = (npDate: NepaliDate) => {
    updateInput(formatNepaliDate(npDate, format, locale), npDate)
    dismissCalendar()
  }

  const handleInputChange = (dateValue: string) => {
    updateInput(dateValue, getNepaliDateOrNull(dateValue, format, locale))
  }

  const handleInputComplete = () => {
    if (movingToCalendar.current) {
      movingToCalendar.current = false
      return
    }

    reformatInputValue()
    setPopup(null)
  }

  return (
    <Popover
      className={classNames('ndt-date-picker')}
      open={popup !== null}
      onOpenChange={open => {
        if (!open) {
          reformatInputValue()
        }
        setPopup(open ? 'open' : null)
      }}
      onContentMouseDown={() => {
        movingToCalendar.current = true
      }}
      onContentBlur={() => {
        movingToCalendar.current = false
      }}
      content={
        <div
          id={dialogId}
          role="dialog"
          lang={locale}
          aria-label={locale === 'ne' ? 'मिति छान्नुहोस्' : 'Choose a date'}
          onKeyDown={event => {
            if (event.key === 'Escape' && !event.defaultPrevented) {
              event.preventDefault()
              event.stopPropagation()
              inputRef.current?.focus()
              setPopup(null)
            }
          }}
        >
          <NepaliCalendar
            autoFocus={popup === 'keyboard'}
            locale={locale}
            selectedNepaliDate={input.date}
            onDateSelect={handleDateSelect}
          />
        </div>
      }
    >
      <NepaliDateInput
        {...rest}
        role="combobox"
        aria-haspopup="dialog"
        aria-expanded={popup !== null}
        aria-controls={popup ? dialogId : undefined}
        aria-keyshortcuts="ArrowDown"
        value={input.text}
        inputElement={inputElement}
        hasError={Boolean(input.text && !input.date)}
        onValueChange={handleInputChange}
        onComplete={handleInputComplete}
        onOpen={element => {
          inputRef.current = element
          movingToCalendar.current = false
          setPopup('open')
        }}
        onNavigate={() => {
          movingToCalendar.current = true
          setPopup('keyboard')
        }}
        onDismiss={dismissCalendar}
      />
    </Popover>
  )
}

export default NepaliDatePicker
