// Scans the page for fillable fields and keeps the live DOM elements around
// (module state, alive for the tab's session) so later phases can fill or
// highlight them by the same index the popup was shown.

let scannedElements = []

const FIELD_SELECTOR = 'input, select, textarea'
const SKIP_TYPES = new Set(['hidden', 'submit', 'button', 'image', 'reset'])

export function resolveLabel(el) {
  if (el.id) {
    const labelEl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`)
    if (labelEl?.textContent.trim()) return labelEl.textContent.trim()
  }
  const wrappingLabel = el.closest('label')
  if (wrappingLabel?.textContent.trim()) return wrappingLabel.textContent.trim()
  if (el.getAttribute('aria-label')) return el.getAttribute('aria-label')
  if (el.placeholder) return el.placeholder
  return ''
}

export function scanForm() {
  const elements = Array.from(document.querySelectorAll(FIELD_SELECTOR)).filter(
    (el) => !el.disabled && !SKIP_TYPES.has(el.type),
  )

  scannedElements = elements

  return elements.map((el, index) => ({
    index,
    id: el.id || '',
    name: el.name || '',
    label: resolveLabel(el),
    placeholder: el.placeholder || '',
    type: el.type || el.tagName.toLowerCase(),
  }))
}

export function getScannedElement(index) {
  return scannedElements[index]
}

export function getScannedElements() {
  return scannedElements
}

export function setFieldValue(el, value) {
  if (el.tagName === 'SELECT') {
    el.value = value
  } else if (el.type === 'checkbox' || el.type === 'radio') {
    el.checked = Boolean(value)
  } else {
    el.value = value
  }
  // Dispatch so framework-bound forms (React/Vue-controlled inputs) pick up the change.
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
}

export function highlightField(el) {
  const previousOutline = el.style.outline
  const previousOffset = el.style.outlineOffset
  el.style.outline = '2px solid #2f8a3e'
  el.style.outlineOffset = '1px'
  setTimeout(() => {
    el.style.outline = previousOutline
    el.style.outlineOffset = previousOffset
  }, 1500)
}

/** Applies { fieldIndex: value } to the live DOM and returns the indexes actually filled. */
export function fillFields(mapping) {
  const filledIndexes = []
  for (const [indexStr, value] of Object.entries(mapping)) {
    const el = scannedElements[Number(indexStr)]
    if (!el) continue
    setFieldValue(el, value)
    highlightField(el)
    filledIndexes.push(Number(indexStr))
  }
  return filledIndexes
}
