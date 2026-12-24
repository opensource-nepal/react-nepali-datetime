import { createElement } from 'react'
import { NepaliCalendar, NepaliDatePicker } from 'react-nepali-datetime'
import cjs = require('react-nepali-datetime')

createElement(NepaliDatePicker, {
  inputElement: createElement('input', { name: 'birthday' }),
  onDateSelect: (text, date) => text || date?.getYear(),
})
createElement(NepaliCalendar, { locale: 'ne', onDateSelect: date => date.getDate() })

createElement(cjs.NepaliDatePicker, { value: '2081-02-32' })
createElement(cjs.NepaliCalendar, { onDateSelect: date => date.getMonth() })
