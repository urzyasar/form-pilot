import { useState } from 'react'
import { SCAN_FORM, FILL_FIELDS, START_WALKTHROUGH } from '../../shared/messages.js'
import { PROFILE_BIO_KEY, getStorage } from '../../shared/storage.js'
import { buildFieldMapping, mergeWithProfile, parseInstruction } from '../../shared/nlParser.js'

async function computeMapping(instruction) {
  const [{ [PROFILE_BIO_KEY]: bio = '' }, [tab]] = await Promise.all([
    getStorage(PROFILE_BIO_KEY),
    chrome.tabs.query({ active: true, currentWindow: true }),
  ])
  if (!tab?.id) throw new Error('No active tab')

  // Both the saved bio and the one-off instruction are parsed the same way;
  // anything the instruction states explicitly overrides the bio.
  const profileValues = parseInstruction(bio)
  const instructionValues = parseInstruction(instruction)
  const values = mergeWithProfile(profileValues, instructionValues)
  const { fields } = await chrome.tabs.sendMessage(tab.id, { type: SCAN_FORM })
  const mapping = buildFieldMapping(fields, values)
  return { tabId: tab.id, fields, mapping }
}

function toPreviewList(fields, mapping) {
  return fields
    .filter((field) => mapping[field.index] !== undefined)
    .map((field) => ({
      index: field.index,
      label: field.label || field.name || `field #${field.index}`,
      value: mapping[field.index],
    }))
}

function ChatInput() {
  const [instruction, setInstruction] = useState('')
  const [preview, setPreview] = useState(null)
  const [summary, setSummary] = useState(null)
  const [tabId, setTabId] = useState(null)
  const [status, setStatus] = useState('idle')

  async function handlePreview(event) {
    event.preventDefault()
    setStatus('working')
    setSummary(null)
    try {
      const { fields, mapping } = await computeMapping(instruction)
      setPreview(toPreviewList(fields, mapping))
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  async function handleFill() {
    setStatus('working')
    try {
      const { tabId, fields, mapping } = await computeMapping(instruction)
      const { filledIndexes } = await chrome.tabs.sendMessage(tabId, {
        type: FILL_FIELDS,
        mapping,
      })
      setPreview(toPreviewList(fields, mapping))
      setSummary({
        filled: filledIndexes.length,
        total: fields.length,
        unmatched: fields.filter((field) => !(field.index in mapping)),
      })
      setTabId(tabId)
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  async function handleWalkthroughUnmatched() {
    if (!tabId || !summary) return
    await chrome.tabs.sendMessage(tabId, {
      type: START_WALKTHROUGH,
      indexes: summary.unmatched.map((field) => field.index),
    })
  }

  return (
    <section>
      <h4>Fill instruction</h4>
      <form onSubmit={handlePreview}>
        <textarea
          rows={3}
          placeholder='Leave blank to use your saved info, or override just for this site, e.g. "use my work email jane@work.com"'
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
        />
        <div className="grid">
          <button type="submit" aria-busy={status === 'working'}>
            Preview mapping
          </button>
          <button type="button" onClick={handleFill} aria-busy={status === 'working'}>
            Fill form
          </button>
        </div>
      </form>
      {status === 'error' && <small>Couldn't reach this page — try reloading the tab.</small>}
      {summary && (
        <p>
          Filled {summary.filled} of {summary.total} fields.
          {summary.unmatched.length > 0 && (
            <>
              {' '}
              {summary.unmatched.length} field(s) need manual entry.{' '}
              <button type="button" onClick={handleWalkthroughUnmatched}>
                Walk through the rest
              </button>
            </>
          )}
        </p>
      )}
      {preview && (
        <ul>
          {preview.length === 0 && <li>No fields matched.</li>}
          {preview.map((item) => (
            <li key={item.index}>
              {item.label}: <strong>{item.value}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default ChatInput
