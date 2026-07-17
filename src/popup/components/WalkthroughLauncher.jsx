import { useState } from 'react'
import { START_WALKTHROUGH } from '../../shared/messages.js'

function WalkthroughLauncher() {
  const [status, setStatus] = useState('idle')

  async function handleStart() {
    setStatus('working')
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab?.id) throw new Error('No active tab')
      const response = await chrome.tabs.sendMessage(tab.id, { type: START_WALKTHROUGH })
      setStatus(response?.started ? 'started' : 'empty')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section>
      <h4>Guided walkthrough</h4>
      <button type="button" onClick={handleStart} aria-busy={status === 'working'}>
        Start walkthrough
      </button>
      {status === 'empty' && <small>No fields found on this page.</small>}
      {status === 'error' && <small>Couldn't reach this page — try reloading the tab.</small>}
      {status === 'started' && <small>Walkthrough started — switch to the page tab.</small>}
    </section>
  )
}

export default WalkthroughLauncher
