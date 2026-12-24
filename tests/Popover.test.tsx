import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Popover from '../src/components/core/Popover'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('limits the popup to the visual viewport when zoomed', () => {
  const viewport = Object.assign(new EventTarget(), {
    offsetLeft: 60,
    offsetTop: 40,
    width: 300,
    height: 400,
  })
  vi.stubGlobal('visualViewport', viewport)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(72, 80, 200, 32)
  )
  const { getByText } = render(
    <Popover open content="Calendar">
      <input />
    </Popover>
  )
  const popup = getByText('Calendar')
  expect(popup.style.maxWidth).toBe('284px')
  expect(popup.style.maxHeight).toBe('320px')

  viewport.width = 420
  viewport.dispatchEvent(new Event('resize'))
  expect(popup.style.maxWidth).toBe('404px')
})

it('fits the popup above a low input and repositions it when the viewport grows', () => {
  vi.stubGlobal('innerWidth', 540)
  vi.stubGlobal('innerHeight', 610)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(360, 410, 160, 40)
  )
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(363)
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(347)
  const { getByText } = render(
    <Popover open content="Calendar">
      <input />
    </Popover>
  )
  const popup = getByText('Calendar')
  expect(popup.style.bottom).toBe('100%')
  expect(popup.style.left).toBe('-175px')

  vi.stubGlobal('innerWidth', 900)
  vi.stubGlobal('innerHeight', 900)
  fireEvent(window, new Event('resize'))
  expect(popup.style.top).toBe('100%')
  expect(popup.style.left).toBe('0px')
})
