# React Nepali Datetime

[![npm version](https://img.shields.io/npm/v/react-nepali-datetime?color=48c21a)](https://www.npmjs.com/package/react-nepali-datetime)
[![License](https://img.shields.io/npm/l/react-nepali-datetime?label=License)](https://github.com/opensource-nepal/react-nepali-datetime/blob/main/LICENSE)

Nepali Datetime components for React

![Screenshot of the react-nepali-datetime](https://github.com/user-attachments/assets/814ac48f-54a0-4fa2-9acc-35bd9deb5949)

## Installation

Use matching versions of `react` and `react-dom` (React 18 or 19).

```bash
npm install react-nepali-datetime
```

With Yarn or Bun, use `yarn add react-nepali-datetime` or `bun add react-nepali-datetime`.

## Usage

Both components are client components. In a React Server Components app, put
event handlers such as `onDateSelect` in a client component.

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

## Contribution

We appreciate feedback and contribution to this package. To get started please see our [contribution guide](CONTRIBUTING.md).
