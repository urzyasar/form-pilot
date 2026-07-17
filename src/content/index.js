// Content script: injected into every page, isolated JS scope,
// only a small chrome.* surface (runtime messaging, no chrome.storage direct UI).

import { scanForm, fillFields } from './formScanner.js'
import { startWalkthrough } from './walkthrough.js'
import { SCAN_FORM, FILL_FIELDS, START_WALKTHROUGH } from '../shared/messages.js'

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === SCAN_FORM) {
    sendResponse({ fields: scanForm() })
  } else if (message?.type === FILL_FIELDS) {
    sendResponse({ filledIndexes: fillFields(message.mapping) })
  } else if (message?.type === START_WALKTHROUGH) {
    sendResponse({ started: startWalkthrough(message.indexes) })
  }
})
