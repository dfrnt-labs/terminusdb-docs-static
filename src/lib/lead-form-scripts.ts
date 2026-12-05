import {
  RECAPTCHA_SRC,
  SALESIQ_SRC,
  SALESIQ_WIDGET_CODE,
  ZOHO_ANALYTICS_SRC,
  ZOHO_WEBFORM_NUMBER,
} from '@/lib/contact-form-config'

/**
 * Script loaders for the contact form. Each one adds its script tag once per
 * page life, so a remount after client-side navigation reuses what is there.
 */

export type Grecaptcha = {
  render: (
    container: HTMLElement,
    params: {
      sitekey: string
      size?: 'normal' | 'compact' | 'invisible'
      badge?: 'bottomright' | 'bottomleft' | 'inline'
      theme?: 'light' | 'dark'
      callback?: (token: string) => void
      'expired-callback'?: () => void
      'error-callback'?: () => void
    },
  ) => number
  reset: (widgetId?: number) => void
  execute: (widgetId?: number) => void
}

type SalesIqVisitor = {
  uniqueid?: () => string
  name?: (value: string) => void
  email?: (value: string) => void
}

type ZohoGlobal = {
  salesiq?: {
    widgetcode: string
    values: Record<string, unknown>
    ready: () => void
    visitor?: SalesIqVisitor
  }
}

type WfaTrack = {
  formInfo?: Array<Record<string, unknown>>
  wfa_track_form?: (...args: unknown[]) => void
}

type LeadWindow = Window & {
  grecaptcha?: Grecaptcha
  $zoho?: ZohoGlobal
  _wfa_track?: WfaTrack
  _wfa_fstprtcken?: Record<string, boolean>
  _wFa_ajax_will_be_replaced?: boolean
  _ZohoCookieBar?: { set_config: (config?: unknown) => void }
  tdbRecaptchaOnload?: () => void
}

function leadWindow(): LeadWindow {
  return window as LeadWindow
}

const RECAPTCHA_SCRIPT_ID = 'tdb-recaptcha'
const RECAPTCHA_ONLOAD = 'tdbRecaptchaOnload'
let recaptchaPromise: Promise<Grecaptcha> | undefined

/** Loads reCAPTCHA v2 with explicit render. Resolves when render() is ready. */
export function loadRecaptcha(): Promise<Grecaptcha> {
  const w = leadWindow()
  if (typeof w.grecaptcha?.render === 'function') {
    return Promise.resolve(w.grecaptcha)
  }
  if (recaptchaPromise) return recaptchaPromise

  recaptchaPromise = new Promise<Grecaptcha>((resolve, reject) => {
    w[RECAPTCHA_ONLOAD] = () => {
      if (w.grecaptcha) resolve(w.grecaptcha)
    }
    if (document.getElementById(RECAPTCHA_SCRIPT_ID)) return
    const script = document.createElement('script')
    script.id = RECAPTCHA_SCRIPT_ID
    script.async = true
    script.defer = true
    script.src = `${RECAPTCHA_SRC}?onload=${RECAPTCHA_ONLOAD}&render=explicit`
    script.addEventListener(
      'error',
      () => {
        recaptchaPromise = undefined
        script.remove()
        reject(new Error('reCAPTCHA did not load'))
      },
      { once: true },
    )
    document.head.appendChild(script)
  })
  return recaptchaPromise
}

/** Loads the Zoho SalesIQ widget once. */
export function loadSalesIq() {
  const w = leadWindow()
  w.$zoho = w.$zoho || {}
  w.$zoho.salesiq = w.$zoho.salesiq || {
    widgetcode: SALESIQ_WIDGET_CODE,
    values: {},
    ready() {},
  }
  if (document.getElementById('zsiqscript')) return
  const script = document.createElement('script')
  script.id = 'zsiqscript'
  script.defer = true
  script.src = SALESIQ_SRC
  document.body.appendChild(script)
}

/** Zoho's trackVisitor: links the lead to the SalesIQ visitor. Never throws. */
export function trackSalesIqVisitor(
  form: HTMLFormElement,
  firstName: string,
  lastName: string,
  email: string,
) {
  try {
    const visitor = leadWindow().$zoho?.salesiq?.visitor
    if (!visitor || typeof visitor.uniqueid !== 'function') return
    const uvid = form.elements.namedItem('LDTuvid')
    if (uvid instanceof HTMLInputElement) uvid.value = visitor.uniqueid()
    visitor.name?.(`${firstName} ${lastName}`.trim())
    visitor.email?.(email)
  } catch {
    // SalesIQ is optional: the lead still posts.
  }
}

function trackZohoForm(wfa: WfaTrack | undefined) {
  const info = wfa?.formInfo?.[0]
  if (!info || typeof wfa?.wfa_track_form !== 'function') return
  wfa.wfa_track_form(
    info.id_en,
    info.varid_en,
    info.name,
    info.input_eme,
    info.pgLU_cnsg,
    info.eo_un,
    info.type,
    info.wf_vi_url,
    info.wf_st_url,
    info.wf_aband_url,
    info.consent_type,
    info.cookie_configuration,
    info.webform_id,
  )
}

/** Zoho web form analytics ("do not remove" in Zoho's export). */
export function loadZohoAnalytics() {
  const w = leadWindow()

  // Zoho's generated analytics script would otherwise add a second cookie
  // banner. The site banner is the consent UI, so only keep Zoho's opt-in flag.
  if (!w._ZohoCookieBar) {
    w._ZohoCookieBar = { set_config: () => undefined }
  }
  document.cookie =
    'zcrm_webform_optIn=true; Path=/; Max-Age=2592000; SameSite=Lax'
  w._wfa_fstprtcken = w._wfa_fstprtcken || {}
  w._wfa_fstprtcken[ZOHO_WEBFORM_NUMBER] = true
  w._wFa_ajax_will_be_replaced = false

  const track = () => trackZohoForm(w._wfa_track)
  if (document.getElementById('wf_anal')) {
    track()
    return
  }

  const script = document.createElement('script')
  script.id = 'wf_anal'
  script.async = true
  script.src = ZOHO_ANALYTICS_SRC
  script.addEventListener('load', track, { once: true })
  document.head.appendChild(script)
}
