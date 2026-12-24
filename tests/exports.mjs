import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'
import NepaliDate from 'nepali-datetime'
import React, { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as esm from 'react-nepali-datetime'

const require = createRequire(import.meta.url)
const cjs = require('react-nepali-datetime')

// Script tag users only supply the existing globals, without a JSX runtime.
const globals = { React, NepaliDateTime: NepaliDate }
const umd = require.resolve('react-nepali-datetime/dist/index.umd.js')
runInNewContext(readFileSync(umd, 'utf8'), globals)

// Styles injected before the directive would break the Server Component boundary.
for (const entry of [
  new URL(import.meta.resolve('react-nepali-datetime')),
  require.resolve('react-nepali-datetime'),
]) {
  assert.match(readFileSync(entry, 'utf8'), /^\s*['"]use client['"]/)
}

const selectedNepaliDate = new NepaliDate(2081, 0, 1)
for (const { NepaliCalendar, NepaliDatePicker } of [
  esm,
  cjs,
  globals['react-nepali-datetime'],
]) {
  assert.match(renderToStaticMarkup(createElement(NepaliDatePicker)), /<input/)
  const html = renderToStaticMarkup(
    createElement(NepaliCalendar, { selectedNepaliDate })
  )
  assert.match(html, /ndt-calendar-cell-selected/)
}
