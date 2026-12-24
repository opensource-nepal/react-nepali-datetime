import { cloneElement, ReactElement } from 'react'
import classNames from '../../../utils/classNames'

import styles from './NepaliDateInput.module.scss'

interface INepaliDateInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  inputElement?: ReactElement | null
  onValueChange: (value: string) => void
  onOpen: (input: HTMLInputElement) => void
  onNavigate: () => void
  onDismiss: () => void
  onComplete?: () => void
  hasError?: boolean
}

const NepaliDateInput: React.FC<INepaliDateInputProps> = ({
  inputElement,
  hasError,
  onValueChange,
  onOpen,
  onNavigate,
  onDismiss,
  onComplete,
  ...rest
}) => {
  const custom: React.InputHTMLAttributes<HTMLInputElement> = inputElement?.props ?? {}
  const { onChange, onFocus, onBlur, onKeyDown } = { ...custom, ...rest }
  const inputProps: React.InputHTMLAttributes<HTMLInputElement> = {
    ...rest,
    autoComplete: rest.autoComplete ?? custom.autoComplete ?? 'off',
    'aria-invalid': hasError || (rest['aria-invalid'] ?? custom['aria-invalid']),
    onChange(event) {
      onChange?.(event)
      onValueChange(event.target.value)
    },
    onFocus(event) {
      onFocus?.(event)
      onOpen(event.currentTarget)
    },
    onBlur(event) {
      onBlur?.(event)
      onComplete?.()
    },
    onKeyDown(event) {
      onKeyDown?.(event)
      if (event.defaultPrevented || event.nativeEvent.isComposing) {
        return
      }
      // Close before the browser picks a Tab target inside the disappearing popup.
      if (event.key === 'Enter' || event.key === 'Tab') {
        onComplete?.()
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        onNavigate()
      } else if (event.key === 'Escape' && rest['aria-expanded']) {
        event.preventDefault()
        event.stopPropagation()
        onDismiss()
      }
    },
    className: classNames(
      'ndt-date-input',
      !inputElement && styles.nepaliDateInput,
      hasError && styles.nepaliDateInputError,
      custom.className,
      rest.className
    ),
  }

  if (inputElement) {
    return cloneElement(inputElement, inputProps)
  }
  return <input type="text" {...inputProps} />
}

export default NepaliDateInput
