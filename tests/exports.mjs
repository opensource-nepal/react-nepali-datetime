import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import NepaliDate from 'nepali-datetime'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { NepaliCalendar, NepaliDatePicker } from 'react-nepali-datetime'

const require = createRequire(import.meta.url)
const cjs = require('react-nepali-datetime')

for (const Picker of [NepaliDatePicker, cjs.NepaliDatePicker]) {
  assert.match(renderToStaticMarkup(createElement(Picker)), /<input/)
}

const selectedNepaliDate = new NepaliDate(2081, 0, 1)
for (const Calendar of [NepaliCalendar, cjs.NepaliCalendar]) {
  const html = renderToStaticMarkup(createElement(Calendar, { selectedNepaliDate }))
  assert.match(html, /ndt-calendar-cell-selected/)
}
