# React Nepali Datetime

[![npm version](https://img.shields.io/npm/v/react-nepali-datetime?color=48c21a)](https://www.npmjs.com/package/react-nepali-datetime)
[![License](https://img.shields.io/npm/l/react-nepali-datetime?label=License)](https://github.com/opensource-nepal/react-nepali-datetime/blob/main/LICENSE)

Nepali Datetime components for React

![Screenshot of the react-nepali-datetime](https://github.com/user-attachments/assets/814ac48f-54a0-4fa2-9acc-35bd9deb5949)

## Installation

```bash
npm install react-nepali-datetime
```

or

```bash
yarn add react-nepali-datetime
```

## Usage

```jsx
import { NepaliDatePicker } from 'react-nepali-datetime'

const MyComponent = () => {
  return (
    <>
      <NepaliDatePicker />
    </>
  )
}

export default MyComponent
```

### Using the picker in a form

Use `onDateSelect` to keep a date in sync with your form. It receives the text
and a `NepaliDate` when you type a valid date or choose one in the calendar.
Clearing the field calls `onDateSelect('', null)`. On blur or Enter, the picker
formats short dates and clears invalid text. Use `onChange` to see every edit,
including partial dates.

```jsx
import { useState } from 'react'
import { NepaliDatePicker } from 'react-nepali-datetime'

function Birthday() {
  const [birthday, setBirthday] = useState('')
  return (
    <>
      <label htmlFor="birthday">Birthday (BS)</label>
      <NepaliDatePicker
        id="birthday"
        name="birthday"
        value={birthday}
        onDateSelect={setBirthday}
        required
      />
    </>
  )
}
```

### Keyboard controls

Press **Down Arrow** in the input to focus the selected date or today.
**Tab** from the input moves directly to the next form field.

| In the calendar     | Action                                   |
| ------------------- | ---------------------------------------- |
| Left / Right        | Move one day                             |
| Up / Down           | Move one week                            |
| Home / End          | Move to Sunday / Saturday                |
| Page Up / Page Down | Move one month, or one year with Shift   |
| Enter / Space       | Choose the focused date                  |
| Escape              | Close the picker and return to the input |

## Contribution

We appreciate feedback and contribution to this package. To get started please see our [contribution guide](CONTRIBUTING.md).
