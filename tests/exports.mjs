import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { NepaliCalendar, NepaliDatePicker } from 'react-nepali-datetime'

const require = createRequire(import.meta.url)
const cjs = require('react-nepali-datetime')

for (const Picker of [NepaliDatePicker, cjs.NepaliDatePicker]) {
  assert.match(renderToStaticMarkup(createElement(Picker)), /<input/)
}
for (const Calendar of [NepaliCalendar, cjs.NepaliCalendar]) {
  assert.match(renderToStaticMarkup(createElement(Calendar)), /ndt-calendar/)
}
