// v1: rule-based only, no external API calls. Extracts explicit values out
// of an instruction sentence, then matches profile/parsed values to scanned
// DOM fields by label/name/placeholder heuristics.

const EXTRACT_PATTERNS = {
  name: /\bname(?:\s+is|\s*[:=])\s*([a-z][a-z .'-]*)/i,
  email: /\be-?mail(?:\s+is|\s*[:=])\s*(\S+@\S+\.\S+)|(\S+@\S+\.\S+)/i,
  phone: /\b(?:phone|mobile|tel(?:ephone)?)(?:\s+(?:number\s+)?is|\s*[:=])\s*([+\d][\d\s().-]{5,})/i,
  address: /\baddress(?:\s+is|\s*[:=])\s*([a-z0-9][^,.]*(?:,[^,.]*)*)/i,
}

/** Pulls explicit field values out of a free-text instruction. Keys with no match are omitted. */
export function parseInstruction(instruction) {
  const result = {}
  for (const [key, pattern] of Object.entries(EXTRACT_PATTERNS)) {
    const match = instruction.match(pattern)
    if (match) {
      const value = (match[1] ?? match[2] ?? '').trim()
      if (value) result[key] = value
    }
  }
  return result
}

/** Explicit values in `parsed` win; anything else falls back to the saved profile. */
export function mergeWithProfile(profile, parsed) {
  const merged = { ...profile }
  for (const [key, value] of Object.entries(parsed)) {
    if (value) merged[key] = value
  }
  return merged
}

const FIELD_SYNONYMS = {
  name: [/\bfull\s*name\b/, /\bfirst\s*name\b/, /\byour\s*name\b/, /\bname\b/],
  email: [/\be-?mail\b/],
  phone: [/\bphone\b/, /\bmobile\b/, /\btel(ephone)?\b/],
  address: [/\baddress\b/, /\bstreet\b/],
}

function fieldText(field) {
  return `${field.label} ${field.name} ${field.placeholder}`.toLowerCase()
}

function matchesKey(field, key) {
  const text = fieldText(field)
  if (key === 'name' && /user\s*name|login|nickname/.test(text)) return false
  return FIELD_SYNONYMS[key].some((pattern) => pattern.test(text))
}

/**
 * Matches resolved {name, email, phone, address} values to scanned fields.
 * Returns { fieldIndex: value } — fields with no confident match are omitted.
 */
export function buildFieldMapping(fields, values) {
  const mapping = {}
  for (const field of fields) {
    for (const key of Object.keys(FIELD_SYNONYMS)) {
      const value = values[key]
      if (value && matchesKey(field, key)) {
        mapping[field.index] = value
        break
      }
    }
  }
  return mapping
}
