import { useState } from 'react'
import { SCAN_FORM } from '../../shared/messages.js'

function FieldScanner() {
  const [fields, setFields] = useState(null)
  const [status, setStatus] = useState('idle')

  async function handleScan() {
    setStatus('scanning')
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id) throw new Error('No active tab')
      const response = await chrome.tabs.sendMessage(tab.id, { type: SCAN_FORM })
      setFields(response?.fields ?? [])
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section>
      <h4>Page fields</h4>
      <button type="button" onClick={handleScan} aria-busy={status === 'scanning'}>
        Scan page
      </button>
      {status === 'error' && (
        <small>Couldn't reach this page — try reloading the tab.</small>
      )}
      {fields && (
        <ul>
          {fields.length === 0 && <li>No fields found.</li>}
          {fields.map((field) => (
            <li key={field.index}>
              {field.label || field.name || field.placeholder || `field #${field.index}`}{' '}
              <small>({field.type})</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default FieldScanner
