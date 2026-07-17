// Guided walkthrough: a first-class mode, not just an autofill fallback —
// works standalone over every scanned field, or over a caller-supplied
// subset (e.g. autofill's unmatched fields). Lives entirely in the content
// script's module state for the tab's session; the popup can close mid-walk
// without losing anything since values are written straight to the DOM.

import { getScannedElement, resolveLabel, scanForm, setFieldValue, highlightField } from './formScanner.js'

let state = null // { indexes, step, overlay, tooltip }

function isEditableType(el) {
  return el.tagName !== 'SELECT' && el.type !== 'checkbox' && el.type !== 'radio'
}

function makeButton(text, onClick) {
  const btn = document.createElement('button')
  btn.type = 'button'
  btn.textContent = text
  btn.style.cssText =
    'padding:4px 10px;cursor:pointer;border-radius:4px;border:1px solid #556;' +
    'background:#2b3642;color:#fff;font:inherit;'
  btn.onclick = onClick
  return btn
}

function closeWalkthrough() {
  state?.overlay.remove()
  state = null
}

function positionTooltip(el) {
  const rect = el.getBoundingClientRect()
  const top = Math.min(window.innerHeight - 160, Math.max(8, rect.bottom + 8))
  const left = Math.min(window.innerWidth - 260, Math.max(8, rect.left))
  state.tooltip.style.top = `${top}px`
  state.tooltip.style.left = `${left}px`
}

function advance(delta) {
  const next = state.step + delta
  if (next < 0) return
  if (next >= state.indexes.length) {
    closeWalkthrough()
    return
  }
  state.step = next
  renderStep()
}

function renderStep() {
  const { indexes, step, tooltip } = state
  const el = getScannedElement(indexes[step])
  if (!el) {
    advance(1)
    return
  }

  el.scrollIntoView({ behavior: 'smooth', block: 'center' })
  highlightField(el)

  tooltip.innerHTML = ''

  const progress = document.createElement('div')
  progress.textContent = `Field ${step + 1} of ${indexes.length}`
  progress.style.cssText = 'opacity:.7;font-size:11px;margin-bottom:4px;'
  tooltip.appendChild(progress)

  const label = document.createElement('div')
  label.textContent = resolveLabel(el) || el.name || 'This field'
  label.style.cssText = 'font-weight:600;margin-bottom:6px;'
  tooltip.appendChild(label)

  let input = null
  if (isEditableType(el)) {
    input = document.createElement('input')
    input.type = 'text'
    input.value = el.value || ''
    input.style.cssText = 'width:100%;box-sizing:border-box;margin-bottom:8px;padding:4px;border-radius:4px;border:1px solid #ccc;'
    tooltip.appendChild(input)
  }

  const controls = document.createElement('div')
  controls.style.cssText = 'display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;'
  if (step > 0) controls.appendChild(makeButton('Back', () => advance(-1)))
  controls.appendChild(makeButton('Skip', () => advance(1)))
  controls.appendChild(
    makeButton(step === indexes.length - 1 ? 'Finish' : 'Next', () => {
      if (input) setFieldValue(el, input.value)
      advance(1)
    }),
  )
  controls.appendChild(makeButton('Close', closeWalkthrough))
  tooltip.appendChild(controls)

  positionTooltip(el)
}

/** Starts (or restarts) a walkthrough over `indexes`, or every scanned field if omitted/empty. */
export function startWalkthrough(indexes) {
  closeWalkthrough()

  const targetIndexes = indexes?.length ? indexes : scanForm().map((field) => field.index)
  if (targetIndexes.length === 0) return false

  const overlay = document.createElement('div')
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none;'

  const tooltip = document.createElement('div')
  tooltip.style.cssText =
    'position:fixed;pointer-events:auto;background:#1f2933;color:#fff;padding:10px;' +
    'border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.35);width:240px;' +
    "font:13px/1.4 system-ui,-apple-system,sans-serif;"
  overlay.appendChild(tooltip)
  document.body.appendChild(overlay)

  state = { indexes: targetIndexes, step: 0, overlay, tooltip }
  renderStep()
  return true
}
