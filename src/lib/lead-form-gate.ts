/**
 * Pure state for the contact form gate. The order is fixed:
 * 1. Nothing loads and Submit is off.
 * 2. The privacy box is ticked: reCAPTCHA and SalesIQ load, the captcha shows.
 * 3. The captcha is solved: Submit turns on.
 * An expired captcha or an unticked privacy box turns Submit off again.
 *
 * No imports, so the unit test can load this file directly with node --test.
 */

export type LeadGateState = {
  privacyAccepted: boolean
  captchaVerified: boolean
  submitting: boolean
}

export type LeadGateEvent =
  | { type: 'privacy'; accepted: boolean }
  | { type: 'captcha-verified' }
  | { type: 'captcha-expired' }
  | { type: 'submit' }

export type LeadGateView = {
  /** Load the reCAPTCHA and SalesIQ scripts (the loaders run once only). */
  loadScripts: boolean
  captchaVisible: boolean
  submitEnabled: boolean
}

export const INITIAL_LEAD_GATE: LeadGateState = {
  privacyAccepted: false,
  captchaVerified: false,
  submitting: false,
}

export function leadGateReducer(
  state: LeadGateState,
  event: LeadGateEvent,
): LeadGateState {
  switch (event.type) {
    case 'privacy':
      if (event.accepted === state.privacyAccepted) return state
      // Unticking hides the captcha, so a new tick needs a new captcha.
      return { ...state, privacyAccepted: event.accepted, captchaVerified: false }
    case 'captcha-verified':
      if (!state.privacyAccepted) return state
      return { ...state, captchaVerified: true }
    case 'captcha-expired':
      return { ...state, captchaVerified: false }
    case 'submit':
      if (!leadGateView(state).submitEnabled) return state
      return { ...state, submitting: true }
    default:
      return state
  }
}

export function leadGateView(state: LeadGateState): LeadGateView {
  return {
    loadScripts: state.privacyAccepted,
    captchaVisible: state.privacyAccepted,
    submitEnabled:
      state.privacyAccepted && state.captchaVerified && !state.submitting,
  }
}

export const CONTACT_US_LEAD_NAME = 'terminusdb-contact-us-form'
const LEAD_NAME_MAX = 255

/**
 * Value for the Zoho "Lead Magnet Name" field (LEADCF16).
 * /contact/ sends `terminusdb-contact-us-form`; a dead-end page sends
 * `terminusdb-contact-us-form:<intent>`. A click source adds `:<source>`.
 */
export function leadMagnetName(intent?: string, source?: string): string {
  const cleaned = (intent ?? '').trim()
  let name = CONTACT_US_LEAD_NAME
  if (cleaned && cleaned !== CONTACT_US_LEAD_NAME) {
    name = cleaned.startsWith(`${CONTACT_US_LEAD_NAME}:`)
      ? cleaned
      : `${CONTACT_US_LEAD_NAME}:${cleaned}`
  }
  if (source) name = `${name}:${source}`
  return name.slice(0, LEAD_NAME_MAX)
}

/** The same email check as Zoho's generated form. */
export function validZohoEmail(value: string): boolean {
  const email = value.trim()
  const atpos = email.indexOf('@')
  const dotpos = email.lastIndexOf('.')
  return !(atpos < 1 || dotpos < atpos + 2 || dotpos + 2 >= email.length)
}
