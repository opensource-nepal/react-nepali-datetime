import { useState } from 'react'
import NepaliDatePicker from './components/NepaliDatePicker'
import './App.css'

function App() {
  const [inputValue, setInputValue] = useState('')

  return (
    <main>
      <h1>React Nepali DateTime</h1>
      <p id="instructions">
        Type a Bikram Sambat date or press <kbd>↓</kbd> to enter the calendar. Use the
        arrow keys to move, Enter to select and Escape to cancel.
      </p>
      <form method="get">
        <label htmlFor="date1">Date (YYYY-MM-DD)</label>
        <NepaliDatePicker id="date1" name="date1" aria-describedby="instructions" />
        <label htmlFor="dateNe" lang="ne">
          नेपाली मिति
        </label>
        <NepaliDatePicker
          id="dateNe"
          name="dateNe"
          lang="ne"
          locale="ne"
          placeholder="२०८१-०२-३२"
        />
        <h2>Shared value</h2>
        <p>Choose or clear a date in either field to update both.</p>
        <label htmlFor="date2">Controlled input</label>
        <NepaliDatePicker
          id="date2"
          name="date2"
          value={inputValue}
          onDateSelect={setInputValue}
        />
        <label htmlFor="date3">Custom input</label>
        <NepaliDatePicker
          value={inputValue}
          onDateSelect={setInputValue}
          inputElement={<input id="date3" name="date3" className="customInput" />}
        />
        <output htmlFor="date2 date3">Selected date: {inputValue || 'None'}</output>
        <button type="submit">Submit</button>
      </form>
    </main>
  )
}

export default App
