export const ZOHO_OPTIN_SCRIPT_SRC = 'https://ma.zoho.eu/js/optin.min.js'
export const ZOHO_FORM_IX =
  '3zd3300774fcfed962b8f4dae162c42953ac3a454aada9fffe0907e66ecb5a3cc3'
export const ZOHO_FORM_ROOT_ID = `sf${ZOHO_FORM_IX}`
export const ZOHO_TRACKING_CODE = 'ZCFORMVIEW'

const ZOHO_OPTIN_SCRIPT_ID = 'tdb-zoho-optin'

type ZohoOptinWindow = Window & {
  setupSF?: (
    formId: string,
    trackingCode: string,
    isPopup: boolean,
    theme: string,
  ) => void
}

let optinScriptPromise: Promise<void> | undefined

function zohoWindow(): ZohoOptinWindow {
  return window as ZohoOptinWindow
}

/** Loads Zoho's opt-in script once. Call only after analytics consent. */
export function loadZohoOptinScript(): Promise<void> {
  if (typeof zohoWindow().setupSF === 'function') return Promise.resolve()
  if (optinScriptPromise) return optinScriptPromise

  optinScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.getElementById(ZOHO_OPTIN_SCRIPT_ID)
    if (existing instanceof HTMLScriptElement) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => {
          optinScriptPromise = undefined
          reject(new Error('Zoho opt-in script did not load'))
        },
        { once: true },
      )
      return
    }

    const script = document.createElement('script')
    script.id = ZOHO_OPTIN_SCRIPT_ID
    script.async = true
    script.src = ZOHO_OPTIN_SCRIPT_SRC
    script.addEventListener('load', () => resolve(), { once: true })
    script.addEventListener(
      'error',
      () => {
        optinScriptPromise = undefined
        script.remove()
        reject(new Error('Zoho opt-in script did not load'))
      },
      { once: true },
    )
    document.head.appendChild(script)
  })
  return optinScriptPromise
}

/** Installs Zoho's view, interaction and fingerprint tracking on the form. */
export async function setupZohoOptin(): Promise<void> {
  await loadZohoOptinScript()
  const setupSF = zohoWindow().setupSF
  if (typeof setupSF !== 'function') {
    throw new Error('Zoho opt-in script did not initialise')
  }
  setupSF(ZOHO_FORM_ROOT_ID, ZOHO_TRACKING_CODE, false, 'light')
}

/** Waits briefly for the view response and dig.js fingerprint inputs. */
export function waitForZohoOptinData(
  form: HTMLFormElement,
  timeoutMs = 1600,
): Promise<void> {
  const startedAt = Date.now()
  return new Promise((resolve) => {
    function check() {
      const fingerprint = form.querySelector('input[name="di"]')
      const org = document.getElementById('zcOrgIx')
      const referrer = document.getElementById(`zc${ZOHO_FORM_IX}`)
      if (
        (fingerprint && org && referrer) ||
        Date.now() - startedAt >= timeoutMs
      ) {
        resolve()
      } else {
        window.setTimeout(check, 50)
      }
    }
    check()
  })
}

/** Replays one form interaction after consent is granted at submit time. */
export function recordZohoOptinInteraction() {
  if (
    !document.getElementById('zcOrgIx') ||
    !document.getElementById('zcActIx') ||
    !document.getElementById('zcCustIx')
  ) {
    return
  }
  const body = document.querySelector(
    `#${ZOHO_FORM_ROOT_ID} #customForm [name="SIGNUP_BODY"]`,
  )
  if (body instanceof HTMLElement) body.click()
}

function setHiddenInput(form: HTMLFormElement, name: string, value: string) {
  const existing = form.elements.namedItem(name)
  if (existing instanceof HTMLInputElement) {
    existing.value = value
    return
  }
  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = name
  input.value = value
  form.appendChild(input)
}

function copyHiddenInput(form: HTMLFormElement, id: string, name: string) {
  const source = document.getElementById(id)
  if (source instanceof HTMLInputElement)
    setHiddenInput(form, name, source.value)
}

/** Adds the attribution parameters saveOptin() appends to its own request. */
export function addZohoConversionFields(form: HTMLFormElement) {
  let sourceURL = window.location.href
  try {
    sourceURL = window.top?.location.href ?? sourceURL
  } catch {
    // A framed page cannot read the top location cross-origin.
  }
  setHiddenInput(form, 'responseMode', 'inline')
  setHiddenInput(form, 'sourceURL', sourceURL)
  copyHiddenInput(form, `zc${ZOHO_FORM_IX}`, 'tpIx')
  copyHiddenInput(form, 'zcCustIx', 'custIx')
  copyHiddenInput(form, `zcCntr${ZOHO_FORM_IX}`, 'cntrIx')
}
