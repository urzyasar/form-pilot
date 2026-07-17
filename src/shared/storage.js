// Thin wrapper around chrome.storage.sync so popup, background, and
// content scripts share one read/write path instead of touching the API directly.

// The user's info as one free-text blurb (e.g. "My name is Jane Doe, email
// jane@co.com, phone 555-1234"), parsed on demand by shared/nlParser.js —
// no separate structured profile form.
export const PROFILE_BIO_KEY = 'profileBio'

export async function getStorage(keys) {
  return chrome.storage.sync.get(keys)
}

export async function setStorage(items) {
  return chrome.storage.sync.set(items)
}

export function onStorageChange(callback) {
  chrome.storage.onChanged.addListener(callback)
}
