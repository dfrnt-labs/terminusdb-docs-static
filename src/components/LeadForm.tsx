'use client'

import { type FormEvent, useEffect, useId, useState } from 'react'
import clsx from 'clsx'

import { buttonClass } from '@/components/Button'
import {
  CONSENT_CHANGE_EVENT,
  acceptAnalyticsConsent,
  hasAnalyticsConsent,
} from '@/lib/consent'
import {
  CURRENT_SYSTEM_OPTIONS,
  DEFAULT_LEAD_CATEGORY,
  PRIVACY_URL,
  TERMS_URL,
  ZOHO_ANALYTICS_SRC,
  ZOHO_FORM_ACTION,
  ZOHO_FORM_NAME,
  ZOHO_HIDDEN_FIELDS,
  ZOHO_HONEYPOT_NAME,
  type LeadMagnetCategory,
} from '@/lib/contact-form-config'
import {
  contactIntentForSource,
  normalizeContactSource,
  type ContactSource,
} from '@/lib/contact-source'
import { LEAD_PENDING_KEY } from '@/lib/lead-pending'

type LeadFormProps = {
  intent: string
  category?: LeadMagnetCategory
  className?: string
}

type Errors = Partial<Record<'firstName' | 'lastName' | 'email', string>>

type WfaTrack = {
  formInfo?: Array<Record<string, unknown>>
  wfa_track_form?: (...args: unknown[]) => void
}

const inputClass =
  'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-sky-400'
const labelClass =
  'block text-sm font-semibold text-slate-900 dark:text-slate-100'
const helpClass = 'mt-1 text-xs text-slate-500 dark:text-slate-400'
const errorClass = 'mt-1 text-sm text-red-600 dark:text-red-400'

function validEmail(value: string): boolean {
  const at = value.indexOf('@')
  const dot = value.indexOf('.', at + 2)
  return at > 0 && dot > at + 1 && dot < value.length - 1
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

function loadZohoAnalytics() {
  const w = window as Window & {
    _wfa_track?: WfaTrack
    _ZohoCookieBar?: { set_config: (config?: unknown) => void }
  }

  // Zoho's generated analytics script would otherwise add a second cookie
  // banner. The site banner is the consent UI, so only keep Zoho's opt-in flag.
  if (!w._ZohoCookieBar) {
    w._ZohoCookieBar = { set_config: () => undefined }
  }
  document.cookie =
    'zcrm_webform_optIn=true; Path=/; Max-Age=2592000; SameSite=Lax'

  const track = () => trackZohoForm(w._wfa_track)
  const existing = document.getElementById('wf_anal')
  if (existing) {
    existing.addEventListener('load', track, { once: true })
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

export function LeadForm({
  intent,
  category = DEFAULT_LEAD_CATEGORY,
  className,
}: LeadFormProps) {
  const reactId = useId()
  const [consentChecked, setConsentChecked] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [contactSource, setContactSource] = useState<ContactSource>()
  const leadIntent = contactIntentForSource(contactSource, intent)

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
    setContactSource(
      normalizeContactSource(
        new URLSearchParams(window.location.search).get('from'),
      ),
    )
  }, [])

  useEffect(() => {
    setConsentChecked(hasAnalyticsConsent())

    function onConsentChange(event: Event) {
      const consent = (event as CustomEvent<{ analytics?: boolean }>).detail
      if (typeof consent?.analytics === 'boolean') {
        setConsentChecked(consent.analytics)
      }
    }

    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
  }, [])

  useEffect(() => {
    if (consentChecked) loadZohoAnalytics()
  }, [consentChecked])

  function handleConsentChange(checked: boolean) {
    setConsentChecked(checked)
    if (checked) acceptAnalyticsConsent()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget

    if (!consentChecked) {
      event.preventDefault()
      return
    }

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
    else if (!validEmail(email)) {
      nextErrors.email = 'Enter an email with @ and a dot after it.'
    }

    if (Object.keys(nextErrors).length > 0) {
      event.preventDefault()
      setErrors(nextErrors)
      const firstError = ['firstName', 'lastName', 'email'].find(
        (key) => nextErrors[key as keyof Errors],
      ) as keyof Errors
      document.getElementById(ids[firstError])?.focus()
      return
    }

    setErrors({})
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
    setSubmitting(true)
  }

  return (
    <form
      name={ZOHO_FORM_NAME}
      action={ZOHO_FORM_ACTION}
      method="post"
      acceptCharset="UTF-8"
      noValidate
      onSubmit={handleSubmit}
      className={clsx(
        'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800/60',
        className,
      )}
    >
      {Object.entries(ZOHO_HIDDEN_FIELDS).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} readOnly />
      ))}
      <input type="hidden" name="LEADCF2" value={category} readOnly />
      <input type="hidden" name="LEADCF16" value={leadIntent} readOnly />
      <input
        type="text"
        name={ZOHO_HONEYPOT_NAME}
        defaultValue=""
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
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
          checked={consentChecked}
          onChange={(event) => handleConsentChange(event.currentTarget.checked)}
          className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
        />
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
          , and to cookies on this site.
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!consentChecked || submitting}
          className={clsx(
            buttonClass('primary', 'md'),
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {submitting ? 'Sending…' : 'Send message'}
        </button>
        {!consentChecked && (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Please accept to submit
          </p>
        )}
      </div>
    </form>
  )
}
