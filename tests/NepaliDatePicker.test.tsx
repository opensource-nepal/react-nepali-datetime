import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NepaliDatePicker } from '../src'

afterEach(cleanup)

describe('NepaliDatePicker', () => {
  it('keeps the calendar open while changing year and month, then selects 32 Jestha', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker value="2080-01-15" onDateSelect={onDateSelect} />)

    const input = screen.getByRole<HTMLInputElement>('textbox')
    expect(screen.queryByRole('combobox')).toBeNull()
    await user.click(input)
    await user.selectOptions(screen.getByDisplayValue('2080'), '2081')
    await user.selectOptions(screen.getByDisplayValue('Baisakh'), 'Jestha')
    await user.click(screen.getByText('32'))

    expect(input.value).toBe('2081-02-32')
    expect(screen.queryByRole('combobox')).toBeNull()
    const [value, date] = onDateSelect.mock.lastCall!
    expect(value).toBe(input.value)
    expect(date.formatEnglishDate('YYYY-MM-DD')).toBe('2024-06-14')
  })

  it('normalizes a typed date on Enter', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('textbox')

    await user.type(input, '2081-4-9{Enter}')

    expect(input.value).toBe('2081-04-09')
    expect(onDateSelect).toHaveBeenLastCalledWith('2081-04-09', expect.anything())
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('clears an impossible date on blur so a required field stays invalid', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker required onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('textbox')

    await user.click(input)
    await user.paste('2081-03-32')
    expect(input.value).toBe('2081-03-32')
    expect(onDateSelect).not.toHaveBeenCalled()
    await user.tab()

    expect(input.validity.valueMissing).toBe(true)
    expect(onDateSelect).toHaveBeenCalledWith('', null)
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('parses and displays Nepali digits with a custom format', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(
      <NepaliDatePicker locale="ne" format="DD/MM/YYYY" onDateSelect={onDateSelect} />
    )
    const input = screen.getByRole<HTMLInputElement>('textbox')

    await user.click(input)
    await user.paste('३२/०२/२०८१')
    expect(screen.getByDisplayValue<HTMLSelectElement>('जेठ').value).toBe('1')
    await user.click(screen.getByText('१५'))

    expect(input.value).toBe('१५/०२/२०८१')
    expect(onDateSelect.mock.lastCall![1].format('YYYY-MM-DD')).toBe('2081-02-15')
  })

  it('updates a custom input and the open calendar when the parent changes the date', async () => {
    const user = userEvent.setup()
    const inputElement = <input aria-label="Birthday" name="birthday" />
    const { rerender } = render(
      <NepaliDatePicker inputElement={inputElement} value="2080-01-15" />
    )
    const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Birthday' })
    await user.click(input)
    rerender(<NepaliDatePicker inputElement={inputElement} value="2081-02-32" />)

    expect(input.name).toBe('birthday')
    expect(input.value).toBe('2081-02-32')
    expect(screen.getByDisplayValue<HTMLSelectElement>('Jestha').value).toBe('1')
    await user.click(document.body)
    expect(screen.queryByRole('combobox')).toBeNull()
  })
})
