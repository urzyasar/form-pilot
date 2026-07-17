// Service worker: no DOM, no window. Never hold state in variables —
// persist everything via chrome.storage and recompute from it on each event.

chrome.runtime.onInstalled.addListener(() => {
  console.log('Fill Genie installed')
})
