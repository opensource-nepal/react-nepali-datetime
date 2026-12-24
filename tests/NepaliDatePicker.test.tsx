import { useLayoutEffect, useRef, useState } from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NepaliDatePicker } from '../src'

afterEach(cleanup)

describe('NepaliDatePicker', () => {
  it.each(['default', 'custom'])(
    'closes the calendar when the %s input becomes disabled',
    async kind => {
      const user = userEvent.setup()
      const onDateSelect = vi.fn()
      const picker = (disabled: boolean) => {
        const props =
          kind === 'custom'
            ? { inputElement: <input disabled={disabled} /> }
            : { disabled }
        return <NepaliDatePicker {...props} onDateSelect={onDateSelect} />
      }
      const { rerender } = render(picker(false))
      const input = screen.getByRole<HTMLInputElement>('combobox')
      await user.click(input)
      await user.keyboard('{ArrowDown}')
      expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)

      rerender(picker(true))
      expect(input.disabled).toBe(true)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(input.getAttribute('aria-expanded')).toBe('false')
      await user.click(input)
      rerender(picker(false))
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(onDateSelect).not.toHaveBeenCalled()
    }
  )

  it('keeps the calendar open while changing year and month, then selects 32 Jestha', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker value="2080-01-15" onDateSelect={onDateSelect} />)

    const input = screen.getByRole<HTMLInputElement>('combobox')
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(input)
    await user.selectOptions(screen.getByDisplayValue('2080'), '2081')
    await user.selectOptions(screen.getByDisplayValue('Baisakh'), 'Jestha')
    await user.click(screen.getByText('32'))

    expect(input.value).toBe('2081-02-32')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onDateSelect).toHaveBeenCalledTimes(1)
    const [value, date] = onDateSelect.mock.lastCall!
    expect(value).toBe(input.value)
    expect(date.formatEnglishDate('YYYY-MM-DD')).toBe('2024-06-14')
  })

  it('clears the parent value immediately and does not report the clear again on blur', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    function Form() {
      const [value, setValue] = useState('2081-02-32')
      return (
        <>
          <NepaliDatePicker
            value={value}
            onDateSelect={(text, date) => {
              setValue(text)
              onDateSelect(text, date)
            }}
          />
          <output>{value || 'No date'}</output>
        </>
      )
    }
    render(<Form />)

    await user.clear(screen.getByRole('combobox'))
    expect(screen.getByRole('status').textContent).toBe('No date')
    await user.tab()

    expect(onDateSelect).toHaveBeenCalledExactlyOnceWith('', null)
  })

  it('keeps partial text while the pointer moves across the calendar', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('combobox')

    await user.type(input, '2081-02-')
    await user.hover(screen.getByText('15'))
    expect(input.value).toBe('2081-02-')
    expect(onDateSelect).not.toHaveBeenCalled()
    await user.keyboard('32{Enter}')
    expect(onDateSelect).toHaveBeenLastCalledWith('2081-02-32', expect.anything())
  })

  it('exposes updated form data as soon as the parent commits a reset', () => {
    const onCommit = vi.fn()
    function Form({ value }: { value: string }) {
      const ref = useRef<HTMLFormElement>(null)
      useLayoutEffect(() => {
        onCommit(new FormData(ref.current!).get('birthday'))
      }, [value])
      return (
        <form ref={ref}>
          <NepaliDatePicker name="birthday" value={value} />
        </form>
      )
    }
    const { rerender } = render(<Form value="2081-02-32" />)
    rerender(<Form value="" />)
    expect(onCommit).toHaveBeenLastCalledWith('')
    rerender(<Form value="2081-03-01" />)
    expect(onCommit).toHaveBeenLastCalledWith('2081-03-01')
  })

  it('does not report a selection when the user only inspects the calendar', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker value="2081-02-32" onDateSelect={onDateSelect} />)

    await user.click(screen.getByRole('combobox'))
    await user.hover(screen.getByText('15'))
    await user.tab()

    expect(onDateSelect).not.toHaveBeenCalled()
  })

  it('moves to the next form field on Tab', async () => {
    const user = userEvent.setup()
    render(
      <>
        <NepaliDatePicker aria-label="Birthday" />
        <input aria-label="Name" />
      </>
    )
    await user.click(screen.getByLabelText('Birthday'))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByLabelText('Name'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('navigates across New Year, cancels, then selects from the keyboard', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    const onSubmit = vi.fn(event => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <NepaliDatePicker
          aria-label="Date"
          value="2080-12-30"
          onDateSelect={onDateSelect}
        />
      </form>
    )
    const input = screen.getByLabelText<HTMLInputElement>('Date')
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: '1 Baisakh 2081' })
    )
    await user.keyboard('{Escape}')
    expect(document.activeElement).toBe(input)
    expect(input.getAttribute('aria-expanded')).toBe('false')
    expect(input.value).toBe('2080-12-30')
    expect(onDateSelect).not.toHaveBeenCalled()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('dialog').id).toBe(input.getAttribute('aria-controls'))
    await user.keyboard('{ArrowRight}{Enter}')
    expect(input.value).toBe('2081-01-01')
    expect(onDateSelect).toHaveBeenCalledExactlyOnceWith(
      '2081-01-01',
      expect.anything()
    )
    expect(document.activeElement).toBe(input)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('normalizes a typed date on Enter', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('combobox')

    await user.type(input, '2081-4-9{Enter}')

    expect(input.value).toBe('2081-04-09')
    expect(onDateSelect).toHaveBeenLastCalledWith('2081-04-09', expect.anything())
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('preserves unfinished text on Escape and clears it when leaving the picker', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('combobox')
    await user.type(input, '2081-{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.keyboard('{ArrowDown}{Escape}')
    expect(input.value).toBe('2081-')
    expect(onDateSelect).not.toHaveBeenCalled()

    await user.keyboard('{ArrowDown}{Tab}')
    expect(input.value).toBe('')
    expect(onDateSelect).toHaveBeenCalledExactlyOnceWith('', null)
  })

  it('reports an invalid paste just once on an outside click', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker onDateSelect={onDateSelect} />)
    await user.click(screen.getByRole('combobox'))
    await user.paste('2081-03-32')
    await user.click(document.body)
    expect(onDateSelect).toHaveBeenCalledExactlyOnceWith('', null)
  })

  it('clears an impossible date on blur so a required field stays invalid', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(<NepaliDatePicker required onDateSelect={onDateSelect} />)
    const input = screen.getByRole<HTMLInputElement>('combobox')

    await user.click(input)
    await user.paste('2081-03-32')
    expect(input.value).toBe('2081-03-32')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(onDateSelect).not.toHaveBeenCalled()
    await user.tab()

    expect(input.validity.valueMissing).toBe(true)
    expect(input.hasAttribute('aria-invalid')).toBe(false)
    expect(onDateSelect).toHaveBeenCalledExactlyOnceWith('', null)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('accepts input when a form also listens for input events', async () => {
    const user = userEvent.setup()
    const onFocus = vi.fn()
    const onChange = vi.fn()
    const onKeyDown = vi.fn()
    const onBlur = vi.fn()
    render(
      <NepaliDatePicker
        onFocus={onFocus}
        onChange={onChange}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      />
    )
    const input = screen.getByRole<HTMLInputElement>('combobox')
    await user.tab()
    expect(onFocus).toHaveBeenCalledOnce()
    expect(screen.getByRole('dialog', { name: 'Choose a date' }).id).toBe(
      input.getAttribute('aria-controls')
    )

    await user.paste('2081-4-9')
    expect(onChange).toHaveBeenCalledOnce()
    expect(input.value).toBe('2081-4-9')
    await user.keyboard('{Enter}')
    expect(onKeyDown).toHaveBeenCalledOnce()
    expect(input.value).toBe('2081-04-09')
    await user.tab()
    expect(onBlur).toHaveBeenCalledOnce()
  })

  it('leaves unfinished text alone when Enter belongs to an IME or a custom input', async () => {
    const user = userEvent.setup()
    const onKeyDown = vi.fn(event => event.preventDefault())
    const { rerender } = render(<NepaliDatePicker />)
    const input = screen.getByRole<HTMLInputElement>('combobox')
    await user.type(input, '2081-')
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
    expect(input.value).toBe('2081-')

    rerender(<NepaliDatePicker inputElement={<input onKeyDown={onKeyDown} />} />)
    await user.keyboard('{Enter}')
    expect(onKeyDown).toHaveBeenCalledOnce()
    expect(input.value).toBe('2081-')
  })

  it('parses and displays Nepali digits with a custom format', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(
      <NepaliDatePicker locale="ne" format="DD/MM/YYYY" onDateSelect={onDateSelect} />
    )
    const input = screen.getByRole<HTMLInputElement>('combobox')

    await user.click(input)
    await user.paste('३२/०२/२०८१')
    expect(screen.getByRole('dialog', { name: 'मिति छान्नुहोस्' }).lang).toBe('ne')
    expect(screen.getByDisplayValue<HTMLSelectElement>('जेठ').value).toBe('1')
    await user.click(screen.getByText('१५'))

    expect(input.value).toBe('१५/०२/२०८१')
    expect(onDateSelect.mock.lastCall![1].format('YYYY-MM-DD')).toBe('2081-02-15')
  })

  it('updates a custom input and the open calendar when the parent changes the date', async () => {
    const user = userEvent.setup()
    const inputElement = <input aria-label="Birthday" name="birthday" className="dob" />
    const { rerender } = render(
      <NepaliDatePicker inputElement={inputElement} value="2080-01-15" />
    )
    const input = screen.getByRole<HTMLInputElement>('combobox', { name: 'Birthday' })
    await user.click(input)
    rerender(<NepaliDatePicker inputElement={inputElement} value="2081-02-32" />)

    expect(input.name).toBe('birthday')
    expect(input.classList.contains('dob')).toBe(true)
    expect(input.value).toBe('2081-02-32')
    expect(screen.getByDisplayValue<HTMLSelectElement>('Jestha').value).toBe('1')
    await user.click(document.body)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
