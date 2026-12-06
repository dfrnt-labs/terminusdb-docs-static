export const ZOHO_OPTIN_SCRIPT_SRC = 'https://ma.zoho.eu/js/optin.min.js'
export const ZOHO_FORM_IX =
  '3zd3300774fcfed962b8f4dae162c42953ac3a454aada9fffe0907e66ecb5a3cc3'
export const ZOHO_FORM_ROOT_ID = `sf${ZOHO_FORM_IX}`
export const ZOHO_FORM_SELECTOR = `#${ZOHO_FORM_ROOT_ID}[data-type="signupform_0"] `
export const ZOHO_TRACKING_CODE = 'ZCFORMVIEW'

const ZOHO_OPTIN_SCRIPT_ID = 'tdb-zoho-optin'

type ZohoOptinWindow = Window & {
  setupSF?: (
    formId: string,
    trackingCode: string,
    isPopup: boolean,
    theme: string,
  ) => void
  saveOptin?: (...args: unknown[]) => unknown
  dataParsing?: (...args: unknown[]) => unknown
  _zps?: { api?: (...args: unknown[]) => unknown }
  ZC_RedirUrl?: string
}

type ZohoResponseHandler = (response: unknown) => void

export type ParsedZohoOptinResponse = {
  responseType?: string
  fields?: Record<string, unknown>
}

let optinScriptPromise: Promise<void> | undefined
let zohoResponseHandler: ZohoResponseHandler | undefined
let dataParsingWrapped = false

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

function getZohoCookie(name: string) {
  const prefix = `${name}=`
  const cookie = document.cookie
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(prefix))
  return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : undefined
}

function zohoSerializeJson(fields: Record<string, unknown>) {
  return `?${Object.keys(fields)
    .map((key) => `${key}=${fields[key]}`)
    .join('&')}`
}

function updateZohoCampaignReferrer(fields: Record<string, unknown>) {
  const counter = fields.cntrIx
  const encryptedFormId = fields.encryptSFId
  if (typeof counter !== 'string' || typeof encryptedFormId !== 'string') return
  const id = `zcCntr${encryptedFormId}`
  const existing = document.getElementById(id)
  if (existing instanceof HTMLInputElement) {
    existing.value = counter
    return
  }
  const input = document.createElement('input')
  input.type = 'hidden'
  input.id = id
  input.value = counter
  document.body.appendChild(input)
}

/** Reproduces Zoho's visitor-identification side effects without its popup UI. */
export function processZohoOptinResponse(response: unknown) {
  const { responseType, fields } = parseZohoOptinResponse(response)
  if (!fields) return
  const isInlineType2 =
    responseType === 'ZC_TYPE_2_JSON' && fields.ZC_NEWOPTINRESPONSE === 0
  const isTypeJson = responseType === 'ZC_TYPEJSON'
  if (!isInlineType2 && !isTypeJson) return

  updateZohoCampaignReferrer(fields)
  if (fields.spmSubmit === true || typeof fields.emailid !== 'string') return

  const zcTpInput = document.querySelector<HTMLInputElement>(
    `#${ZOHO_FORM_ROOT_ID} input[name="zcTP"]`,
  )
  let cookie = getZohoCookie('zc_cu')
  let zcTp: unknown
  if (zcTpInput?.value) {
    try {
      const zcTpData = JSON.parse(zcTpInput.value) as {
        zc_ck?: string
        zc_tp?: unknown
      }
      cookie = zcTpData.zc_ck ?? cookie
      zcTp = zcTpData.zc_tp
    } catch {
      // A malformed zcTP value only means that no website cookie is available.
    }
  }

  const identity: Record<string, unknown> = {
    hostnameFirstParty: window.location.hostname,
    cookie,
    isFromWebsite: 'true',
    url: window.location.href,
    srvc_Type: 2,
    emailid: fields.emailid,
    zsoid: fields.zsoid,
    isNewContact: fields.isNewContact,
    listKey: fields.listId,
  }
  if (zcTp !== undefined) identity.zc_tp = zcTp
  const zcTpCookie = getZohoCookie('zc_tp')
  if (zcTpCookie) identity.zc_tp = zcTpCookie

  const zps = zohoWindow()._zps
  if (fields.isMANewui === true && typeof zps?.api === 'function') {
    zps.api('setMHIdentifierInfo', [fields.emailid])
    return
  }
  if (!cookie) return

  const script = document.createElement('script')
  script.type = 'application/javascript'
  script.src = `${window.location.protocol}//${zohoWindow().ZC_RedirUrl ?? 'maillist-manage.eu'}/wa/addmappingforanonymousandcontacts${zohoSerializeJson(identity)}`
  script.addEventListener('load', () => script.remove(), { once: true })
  document.body.appendChild(script)
}

function wrapDataParsing() {
  const target = zohoWindow()
  if (dataParsingWrapped || typeof target.dataParsing !== 'function') return
  target.dataParsing = function (this: unknown, ...args: unknown[]) {
    try {
      processZohoOptinResponse(args[0])
    } finally {
      zohoResponseHandler?.(args[0])
    }
  }
  dataParsingWrapped = true
}

function setZohoOptinResponseHandler(handler: ZohoResponseHandler | undefined) {
  zohoResponseHandler = handler
}

/** Installs Zoho's view, interaction and fingerprint tracking on the form. */
export async function setupZohoOptin(): Promise<void> {
  await loadZohoOptinScript()
  const setupSF = zohoWindow().setupSF
  if (typeof setupSF !== 'function') {
    throw new Error('Zoho opt-in script did not initialise')
  }
  wrapDataParsing()
  setupSF(ZOHO_FORM_ROOT_ID, ZOHO_TRACKING_CODE, false, 'light')
}

function waitForCondition(check: () => boolean, timeoutMs: number) {
  const startedAt = Date.now()
  return new Promise<boolean>((resolve) => {
    function poll() {
      if (check()) resolve(true)
      else if (Date.now() - startedAt >= timeoutMs) resolve(false)
      else window.setTimeout(poll, 50)
    }
    poll()
  })
}

/** Waits for the view response and dig.js fingerprint inputs. */
export function waitForZohoOptinData(
  form: HTMLFormElement,
  timeoutMs = 2500,
): Promise<boolean> {
  return waitForCondition(() => {
    const fingerprint = form.querySelector('input[name="di"]')
    const org = document.getElementById('zcOrgIx')
    const referrer = document.getElementById(`zc${ZOHO_FORM_IX}`)
    return Boolean(fingerprint && org && referrer)
  }, timeoutMs)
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

/** Waits until Zoho's first-interaction beacon has completed. */
export function waitForZohoOptinImpression(timeoutMs = 2500) {
  return waitForCondition(
    () =>
      performance
        .getEntriesByType('resource')
        .some(
          (entry) =>
            entry.name.includes('category=updImpression') &&
            entry.name.includes(`signupFormIx=${ZOHO_FORM_IX}`),
        ),
    timeoutMs,
  )
}

/** Waits for the identity channel Zoho uses before it can map the visitor. */
export function waitForZohoIdentityChannel(timeoutMs = 5000) {
  return waitForCondition(() => {
    const zps = zohoWindow()._zps
    return typeof zps?.api === 'function' || document.cookie.includes('zc_cu=')
  }, timeoutMs)
}

function decodedResourceName(name: string) {
  try {
    return decodeURIComponent(name).toLowerCase()
  } catch {
    return name.toLowerCase()
  }
}

/** Waits for the PageSense or website-visitor identity call after signup. */
export function waitForZohoIdentitySignal(
  email: string,
  timeoutMs = 8000,
): Promise<boolean> {
  const startedAt = performance.now()
  const normalizedEmail = email.toLowerCase()
  return waitForCondition(
    () =>
      (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
        .filter((entry) => entry.startTime >= startedAt - 20)
        .some((entry) => {
          if (entry.name.includes('addmappingforanonymousandcontacts')) {
            return true
          }
          if (!entry.name.includes('pagesense')) return false
          const decoded = decodedResourceName(entry.name)
          return decoded.includes('"id"') && decoded.includes(normalizedEmail)
        }),
    timeoutMs,
  )
}

/** Waits for Zoho's signup XHR response. */
export function waitForZohoOptinResponse(timeoutMs = 12000) {
  return new Promise<unknown>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      setZohoOptinResponseHandler(undefined)
      reject(new Error('Zoho signup response timed out'))
    }, timeoutMs)
    setZohoOptinResponseHandler((response) => {
      window.clearTimeout(timeout)
      setZohoOptinResponseHandler(undefined)
      resolve(response)
    })
  })
}

/** Runs Zoho's original XHR signup flow, including visitor mapping. */
export function submitZohoOptin() {
  const saveOptin = zohoWindow().saveOptin
  if (typeof saveOptin !== 'function') {
    throw new Error('Zoho opt-in script did not initialise')
  }
  saveOptin(null, false, () => undefined, ZOHO_FORM_SELECTOR, undefined)
}

function decodeHtmlEntities(value: string) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, decimal: string) =>
      String.fromCodePoint(Number.parseInt(decimal, 10)),
    )
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}

function parseJsonObject(value: string) {
  try {
    const parsed: unknown = JSON.parse(value)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
  } catch {
    // Invalid responses are handled as failed signups.
  }
  return undefined
}

export function parseZohoOptinResponse(
  response: unknown,
): ParsedZohoOptinResponse {
  if (response && typeof response === 'object' && !Array.isArray(response)) {
    const fields = response as Record<string, unknown>
    return {
      responseType: String(fields.responseType ?? fields.RESPONSETYPE ?? ''),
      fields,
    }
  }
  if (typeof response !== 'string') return {}
  if (response.includes('ZCERRORJSON')) return { responseType: 'ZCERRORJSON' }
  if (
    response.includes('##ZCJSONSTART##') &&
    response.includes('##ZCJSON##</div>')
  ) {
    const start = response.indexOf('##ZCJSONSTART##') + 15
    const end = response.indexOf('##ZCJSON##</div>')
    const fields = parseJsonObject(
      decodeHtmlEntities(response.substring(start, end)),
    )
    return {
      responseType: String(fields?.RESPONSETYPE ?? 'ZC_TYPE_2_JSON'),
      fields,
    }
  }
  const fields = parseJsonObject(response)
  return {
    responseType: String(fields?.responseType ?? fields?.RESPONSETYPE ?? ''),
    fields,
  }
}

export function zohoOptinResponseSpamRejected(response: unknown) {
  return parseZohoOptinResponse(response).fields?.spmSubmit === true
}

/** True only when Zoho accepted the signup instead of dropping it as spam. */
export function zohoOptinResponseAccepted(response: unknown) {
  const { responseType, fields } = parseZohoOptinResponse(response)
  if (responseType !== 'ZC_TYPEJSON' && responseType !== 'ZC_TYPE_2_JSON') {
    return false
  }
  return Boolean(
    fields &&
      fields.spmSubmit !== true &&
      typeof fields.emailid === 'string' &&
      fields.zsoid !== undefined,
  )
}
