import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import NepaliDate from 'nepali-datetime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NepaliCalendar } from '../src'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const selector = (name: string) =>
  screen.getByRole<HTMLSelectElement>('combobox', { name })

describe('NepaliCalendar', () => {
  it.each([
    ['2024-04-12T18:14:59Z', '2080-12-30', 'Chaitra'],
    ['2024-04-12T18:15:00Z', '2081-01-01', 'Baisakh'],
  ])('shows and selects the same day in Nepal at %s', async (time, date, month) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(time))
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(
      <NepaliCalendar
        selectedNepaliDate={new NepaliDate(2079, 5, 15)}
        onDateSelect={onDateSelect}
      />
    )

    await user.click(button('Today'))

    expect(onDateSelect).toHaveBeenCalledOnce()
    expect(onDateSelect.mock.calls[0][0].format('YYYY-MM-DD')).toBe(date)
    expect(selector('Year').value).toBe(date.slice(0, 4))
    expect(selector('Month').selectedOptions[0].text).toBe(month)
  })

  it('navigates across New Year without selecting a day or submitting the form', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    const onSubmit = vi.fn(event => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <NepaliCalendar
          selectedNepaliDate={new NepaliDate(2081, 0, 1)}
          onDateSelect={onDateSelect}
        />
      </form>
    )

    await user.click(button('Previous month'))
    expect(selector('Year').value).toBe('2080')
    expect(selector('Month').value).toBe('11')
    await user.click(button('Next month'))
    expect(selector('Year').value).toBe('2081')
    expect(selector('Month').value).toBe('0')
    expect(onDateSelect).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('stops at both ends of the range supported by nepali-datetime', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <NepaliCalendar selectedNepaliDate={NepaliDate.minSupportedNepaliDate()} />
    )
    expect(button('Previous month').disabled).toBe(true)
    await user.click(button('Next month'))
    expect(button('Previous month').disabled).toBe(false)

    rerender(
      <NepaliCalendar selectedNepaliDate={NepaliDate.maxSupportedNepaliDate()} />
    )
    expect(button('Next month').disabled).toBe(true)
    await user.click(button('Previous month'))
    expect(button('Next month').disabled).toBe(false)
  })

  it('labels the controls and displays dates in Nepali', async () => {
    const user = userEvent.setup()
    render(
      <NepaliCalendar locale="ne" selectedNepaliDate={new NepaliDate(2081, 0, 1)} />
    )
    await user.click(button('अर्को महिना'))
    expect(selector('वर्ष').selectedOptions[0].text).toBe('२०८१')
    expect(selector('महिना').selectedOptions[0].text).toBe('जेठ')
    expect(button('३२ जेठ २०८१').closest('[lang]')?.getAttribute('lang')).toBe('ne')
    expect(button('३२ जेठ २०८१').textContent).toBe('३२')
    await user.click(button('अघिल्लो महिना'))
    expect(selector('महिना').selectedOptions[0].text).toBe('बैशाख')
  })

  it('uses one Tab stop for the month and keeps the selection while moving focus', async () => {
    const user = userEvent.setup()
    const onDateSelect = vi.fn()
    render(
      <NepaliCalendar
        selectedNepaliDate={new NepaliDate(2081, 1, 32)}
        onDateSelect={onDateSelect}
      />
    )
    button('Next month').focus()
    await user.tab()
    expect(document.activeElement).toBe(button('32 Jestha 2081'))
    expect(document.activeElement?.getAttribute('aria-pressed')).toBe('true')
    await user.keyboard('{ArrowUp}{Home}')
    expect(document.activeElement).toBe(button('20 Jestha 2081'))
    await user.keyboard('{End}{ArrowDown}')
    expect(document.activeElement).toBe(button('1 Asar 2081'))
    await user.keyboard('{ArrowLeft}{PageDown}')
    expect(document.activeElement).toBe(button('31 Asar 2081'))
    expect(onDateSelect).not.toHaveBeenCalled()
    await user.keyboard(' ')
    expect(onDateSelect).toHaveBeenCalledOnce()
    expect(onDateSelect.mock.calls[0][0].format('YYYY-MM-DD')).toBe('2081-03-31')
  })

  it.each([
    [NepaliDate.minSupportedNepaliDate(), '{ArrowLeft}{ArrowUp}{PageUp}'],
    [NepaliDate.maxSupportedNepaliDate(), '{ArrowRight}{ArrowDown}{PageDown}'],
  ] as const)('keeps keyboard focus in range at %s', async (date, keys) => {
    const user = userEvent.setup()
    render(<NepaliCalendar selectedNepaliDate={date} />)
    const edge = screen.getByRole('button', { pressed: true })
    edge.focus()
    await user.keyboard(keys)
    expect(document.activeElement).toBe(edge)
    expect(selector('Year').value).toBe(String(date.getYear()))
    expect(selector('Month').value).toBe(String(date.getMonth()))
  })
})
