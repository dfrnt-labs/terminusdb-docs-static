'use client'

import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
} from 'react'
import clsx from 'clsx'

import { buttonClass } from '@/components/Button'
import { CONSENT_CHANGE_EVENT, acceptAnalyticsConsent } from '@/lib/consent'
import {
  CURRENT_SYSTEM_OPTIONS,
  DEFAULT_LEAD_CATEGORY,
  PRIVACY_URL,
  RECAPTCHA_CONTAINER_ID,
  RECAPTCHA_ERROR,
  RECAPTCHA_SITE_KEY,
  TERMS_URL,
  ZOHO_FORM_ACTION,
  ZOHO_FORM_ID,
  ZOHO_FORM_NAME,
  ZOHO_HIDDEN_FIELDS,
  ZOHO_HONEYPOT_NAME,
  type LeadMagnetCategory,
} from '@/lib/contact-form-config'
import {
  normalizeContactIntent,
  normalizeContactSource,
  type ContactSource,
} from '@/lib/contact-source'
import {
  INITIAL_LEAD_GATE,
  leadGateReducer,
  leadGateView,
  leadMagnetName,
  validZohoEmail,
} from '@/lib/lead-form-gate'
import {
  type Grecaptcha,
  loadRecaptcha,
  loadSalesIq,
  loadZohoAnalytics,
  trackSalesIqVisitor,
} from '@/lib/lead-form-scripts'
import { LEAD_PENDING_KEY } from '@/lib/lead-pending'

type LeadFormProps = {
  intent: string
  category?: LeadMagnetCategory
  className?: string
}

type Errors = Partial<
  Record<'firstName' | 'lastName' | 'email' | 'privacy' | 'captcha', string>
>

const inputClass =
  'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-sky-400'
const labelClass =
  'block text-sm font-semibold text-slate-900 dark:text-slate-100'
const helpClass = 'mt-1 text-xs text-slate-500 dark:text-slate-400'
const errorClass = 'mt-1 text-sm text-red-600 dark:text-red-400'

export function LeadForm({
  intent,
  category = DEFAULT_LEAD_CATEGORY,
  className,
}: LeadFormProps) {
  const reactId = useId()
  const [gate, dispatch] = useReducer(leadGateReducer, INITIAL_LEAD_GATE)
  const view = leadGateView(gate)
  const [errors, setErrors] = useState<Errors>({})
  const [contactSource, setContactSource] = useState<ContactSource>()
  const [queryIntent, setQueryIntent] = useState<string>()
  const leadIntent = leadMagnetName(queryIntent ?? intent, contactSource)
  const captchaRef = useRef<HTMLDivElement>(null)
  const widgetRef = useRef<{ api: Grecaptcha; id: number; el: HTMLElement } | null>(null)

  const ids = {
    firstName: `${reactId}-first-name`,
    lastName: `${reactId}-last-name`,
    email: `${reactId}-email`,
    company: `${reactId}-company`,
    system: `${reactId}-system`,
    message: `${reactId}-message`,
    consent: `${reactId}-consent`,
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setContactSource(normalizeContactSource(params.get('from')))
    setQueryIntent(normalizeContactIntent(params.get('intent')))
  }, [])

  // Withdrawing cookie consent elsewhere on the site also unticks the box.
  useEffect(() => {
    function onConsentChange(event: Event) {
      const consent = (event as CustomEvent<{ analytics?: boolean }>).detail
      if (consent?.analytics === false) {
        dispatch({ type: 'privacy', accepted: false })
      }
    }
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
  }, [])

  const resetCaptcha = useCallback(() => {
    const widget = widgetRef.current
    if (!widget) return
    try {
      widget.api.reset(widget.id)
    } catch {
      // The widget is gone with its element; it is rendered again on demand.
    }
  }, [])

  // The Zoho site key is an invisible reCAPTCHA v2 key. Run the check now; the
  // callback writes the token into g-recaptcha-response and turns Submit on.
  const runCaptcha = useCallback(() => {
    const widget = widgetRef.current
    if (!widget) return
    try {
      widget.api.reset(widget.id)
      widget.api.execute(widget.id)
    } catch {
      setErrors((current) => ({ ...current, captcha: RECAPTCHA_ERROR }))
    }
  }, [])

  // Load scripts and run the captcha only after the privacy tick.
  useEffect(() => {
    if (!view.loadScripts) return
    let cancelled = false
    loadZohoAnalytics()
    loadSalesIq()
    loadRecaptcha()
      .then((api) => {
        const el = captchaRef.current
        if (cancelled || !el) return
        if (widgetRef.current?.el !== el) {
          widgetRef.current = {
            api,
            el,
            id: api.render(el, {
              sitekey: RECAPTCHA_SITE_KEY,
              size: 'invisible',
              badge: 'inline',
              theme: 'light',
              callback: () => {
                setErrors((current) => ({ ...current, captcha: undefined }))
                dispatch({ type: 'captcha-verified' })
              },
              'expired-callback': () => {
                dispatch({ type: 'captcha-expired' })
                runCaptcha()
              },
              'error-callback': () => {
                dispatch({ type: 'captcha-expired' })
                setErrors((current) => ({ ...current, captcha: RECAPTCHA_ERROR }))
              },
            }),
          }
        }
        runCaptcha()
      })
      .catch(() => {
        if (!cancelled) {
          setErrors((current) => ({ ...current, captcha: RECAPTCHA_ERROR }))
        }
      })
    return () => {
      cancelled = true
    }
  }, [view.loadScripts, runCaptcha])

  function handlePrivacyChange(accepted: boolean) {
    dispatch({ type: 'privacy', accepted })
    if (accepted) {
      setErrors((current) => ({ ...current, privacy: undefined }))
      acceptAnalyticsConsent()
    } else {
      resetCaptcha()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget

    for (const name of ['First Name', 'Last Name', 'Email', 'Company', 'LEADCF1']) {
      const field = form.elements.namedItem(name)
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.value = field.value.trim()
      }
    }

    const data = new FormData(form)
    const firstName = String(data.get('First Name') ?? '')
    const lastName = String(data.get('Last Name') ?? '')
    const email = String(data.get('Email') ?? '')
    const nextErrors: Errors = {}

    if (!firstName) nextErrors.firstName = 'Enter your first name.'
    if (!lastName) nextErrors.lastName = 'Enter your last name.'
    if (!email) nextErrors.email = 'Enter your work email.'
    else if (!validZohoEmail(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }
    if (!gate.privacyAccepted) nextErrors.privacy = 'Please accept this'
    else if (!gate.captchaVerified) nextErrors.captcha = RECAPTCHA_ERROR

    if (Object.keys(nextErrors).length > 0 || !view.submitEnabled) {
      event.preventDefault()
      setErrors(nextErrors)
      const firstError = (['firstName', 'lastName', 'email'] as const).find(
        (key) => nextErrors[key],
      )
      if (firstError) document.getElementById(ids[firstError])?.focus()
      return
    }

    // Honeypot: a bot filled the hidden field, so do not post.
    if (String(data.get(ZOHO_HONEYPOT_NAME) ?? '') !== '') {
      event.preventDefault()
      return
    }

    setErrors({})
    trackSalesIqVisitor(form, firstName, lastName, email)
    try {
      window.sessionStorage.setItem(
        LEAD_PENDING_KEY,
        JSON.stringify({
          intent: leadIntent,
          category,
          ...(contactSource ? { from: contactSource } : {}),
          ts: Date.now(),
        }),
      )
    } catch {
      // Storage blocked: the lead still posts, but the conversion cannot be counted.
    }
    // Native POST continues, so Zoho checks the captcha and redirects to returnURL.
    dispatch({ type: 'submit' })
  }

  return (
    <form
      id={ZOHO_FORM_ID}
      name={ZOHO_FORM_NAME}
      action={ZOHO_FORM_ACTION}
      method="post"
      acceptCharset="UTF-8"
      noValidate
      onSubmit={handleSubmit}
      className={clsx(
        '-mx-4 rounded-none border-y border-slate-200 bg-white p-5 shadow-sm sm:-mx-6 sm:p-6 md:mx-0 md:rounded-2xl md:border dark:border-slate-700 dark:bg-slate-800/60',
        className,
      )}
    >
      {Object.entries(ZOHO_HIDDEN_FIELDS).map(([name, value]) => (
        <input
          key={name}
          type="hidden"
          name={name}
          id={name === 'zc_gad' || name === 'ldeskuid' || name === 'LDTuvid' ? name : undefined}
          defaultValue={value}
        />
      ))}
      <input type="hidden" name="LEADCF2" value={category} readOnly />
      <input type="hidden" name="LEADCF16" value={leadIntent} maxLength={255} readOnly />
      <input
        type="text"
        name={ZOHO_HONEYPOT_NAME}
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        style={{ display: 'none' }}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={ids.firstName} className={labelClass}>
            First name <span aria-hidden="true">*</span>
          </label>
          <input
            id={ids.firstName}
            name="First Name"
            type="text"
            required
            maxLength={40}
            autoComplete="given-name"
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? `${ids.firstName}-error` : undefined}
            className={inputClass}
          />
          {errors.firstName && (
            <p id={`${ids.firstName}-error`} className={errorClass}>
              {errors.firstName}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={ids.lastName} className={labelClass}>
            Last name <span aria-hidden="true">*</span>
          </label>
          <input
            id={ids.lastName}
            name="Last Name"
            type="text"
            required
            maxLength={80}
            autoComplete="family-name"
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? `${ids.lastName}-error` : undefined}
            className={inputClass}
          />
          {errors.lastName && (
            <p id={`${ids.lastName}-error`} className={errorClass}>
              {errors.lastName}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={ids.email} className={labelClass}>
          Work email <span aria-hidden="true">*</span>
        </label>
        <input
          id={ids.email}
          name="Email"
          type="email"
          required
          maxLength={100}
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? `${ids.email}-error` : undefined}
          className={inputClass}
        />
        {errors.email && (
          <p id={`${ids.email}-error`} className={errorClass}>
            {errors.email}
          </p>
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={ids.company} className={labelClass}>
            Company
          </label>
          <input
            id={ids.company}
            name="Company"
            type="text"
            maxLength={200}
            autoComplete="organization"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor={ids.system} className={labelClass}>
            Current system
          </label>
          <select id={ids.system} name="LEADCF17" defaultValue="-None-" className={inputClass}>
            {CURRENT_SYSTEM_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option === '-None-' ? 'Select…' : option}
              </option>
            ))}
          </select>
          <p className={helpClass}>What do you currently use?</p>
        </div>
      </div>

      <div className="mt-5">
        <label htmlFor={ids.message} className={labelClass}>
          How might we help you?
        </label>
        <textarea id={ids.message} name="LEADCF1" rows={5} className={inputClass} />
      </div>

      <div className="mt-5 flex items-start gap-3">
        <input
          id={ids.consent}
          type="checkbox"
          required
          checked={gate.privacyAccepted}
          onChange={(event) => handlePrivacyChange(event.currentTarget.checked)}
          aria-invalid={Boolean(errors.privacy)}
          aria-describedby={`${ids.consent}-help${errors.privacy ? ` ${ids.consent}-error` : ''}`}
          className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
        />
        <div className="min-w-0">
          <label htmlFor={ids.consent} className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            I agree to the{' '}
            <a
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400"
            >
              Privacy Policy
            </a>{' '}
            and{' '}
            <a
              href={TERMS_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400"
            >
              Terms of Service
            </a>
            .
          </label>
          <p id={`${ids.consent}-help`} className={helpClass}>
            This also accepts cookies on this site, and loads the captcha.
          </p>
          {errors.privacy && (
            <p id={`${ids.consent}-error`} className={errorClass}>
              {errors.privacy}
            </p>
          )}
        </div>
      </div>

      <div className={clsx('mt-5 max-w-full overflow-hidden', !view.captchaVisible && 'hidden')}>
        <div id={RECAPTCHA_CONTAINER_ID} ref={captchaRef} />
        {errors.captcha && (
          <p className={errorClass} role="alert">
            {errors.captcha}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!view.submitEnabled}
          aria-disabled={!view.submitEnabled}
          className={clsx(
            buttonClass('primary', 'md'),
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {gate.submitting ? 'Sending…' : 'Send message'}
        </button>
        {!gate.submitting && !view.submitEnabled && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {gate.privacyAccepted
              ? 'Please complete the captcha to submit'
              : 'Please accept to submit'}
          </p>
        )}
      </div>
    </form>
  )
}
