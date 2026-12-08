'use client'

import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import { usePathname } from 'next/navigation'
import clsx from 'clsx'

import { trackEvent } from '@/lib/analytics'
import {
  CONSENT_CHANGE_EVENT,
  acceptAnalyticsConsent,
  hasAnalyticsConsent,
} from '@/lib/consent'
import { validZohoEmail } from '@/lib/lead-form-gate'
import {
  NEWSLETTER_KEY,
  NEWSLETTER_SUBSCRIBED,
  shouldShowNewsletterSignup,
} from '@/lib/newsletter-signup'
import {
  ZOHO_FORM_ROOT_ID,
  recordZohoOptinInteraction,
  setupZohoOptin,
  submitZohoOptin,
  waitForZohoIdentityChannel,
  waitForZohoIdentitySignal,
  waitForZohoOptinData,
  waitForZohoOptinImpression,
  waitForZohoOptinResponse,
  zohoOptinResponseAccepted,
  zohoOptinResponseSpamRejected,
} from '@/lib/newsletter-zoho'

const ZOHO_OPTIN_ACTION = 'https://dfrn-zcmp.maillist-manage.eu/weboptin.zc'
const PRIVACY_URL = 'https://gettier.ai/privacy'

const hiddenFields = {
  submitType: 'optinCustomView',
  emailReportId: '',
  formType: 'QuickForm',
  zx: '14add7bfd8',
  zcvers: '2.0',
  oldListIds: '',
  mode: 'OptinCreateView',
  zcld: '',
  zctd: '',
  zc_trackCode: 'ZCFORMVIEW',
  zc_formIx:
    '3zd3300774fcfed962b8f4dae162c42953ac3a454aada9fffe0907e66ecb5a3cc3',
} as const

const hiddenFieldIds = {
  submitType: 'submitType',
  emailReportId: 'emailReportId',
  formType: 'formType',
  zx: 'cmpZuid',
  oldListIds: 'allCheckedListIds',
  mode: 'mode',
  zcld: 'zcld',
  zctd: 'zctd',
  zc_trackCode: 'zc_trackCode',
  zc_formIx: 'zc_formIx',
} as const

const signupBodyAttributes = { name: 'SIGNUP_BODY' } as const
const signupFieldAttributes = { changeitem: 'SIGNUP_FORM_FIELD' } as const

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:focus:border-sky-400 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-500'

type SignupProgress = 'preparing' | 'recording' | 'submitting' | 'connecting'

const progressLabels: Record<SignupProgress, string> = {
  preparing: 'Preparing…',
  recording: 'Recording visit…',
  submitting: 'Submitting…',
  connecting: 'Connecting…',
}

function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  message: string,
): Promise<T> {
  let timeout: number | undefined
  return Promise.race([
    promise.finally(() => window.clearTimeout(timeout)),
    new Promise<T>((_, reject) => {
      timeout = window.setTimeout(() => reject(new Error(message)), timeoutMs)
    }),
  ])
}

type NewsletterSignupProps = {
  consentCheckboxId?: string
  joinButtonId?: string
}

export function NewsletterSignup({
  consentCheckboxId = 'chk-sitewide-pagefeedback-newsletter-consent',
  joinButtonId = 'btn-sitewide-pagefeedback-newsletter-join',
}: NewsletterSignupProps) {
  const pathname = usePathname()
  const reactId = useId()
  const [state, setState] = useState<'loading' | 'form' | 'hidden' | 'thanks'>(
    'loading',
  )
  const [consented, setConsented] = useState(false)
  const [consentUnlocked, setConsentUnlocked] = useState(false)
  const [pending, setPending] = useState(false)
  const [progress, setProgress] = useState<SignupProgress>()
  const [error, setError] = useState<string>()
  const pendingRef = useRef(false)
  const consentedHereRef = useRef(false)
  const trackingReadyRef = useRef(false)
  const trackingPromiseRef = useRef<Promise<void> | undefined>(undefined)
  const formRef = useRef<HTMLFormElement>(null)
  const formSeenAtRef = useRef(0)

  const ids = {
    email: `${reactId}-newsletter-email`,
    name: `${reactId}-newsletter-name`,
    error: `${reactId}-newsletter-error`,
  }

  useEffect(() => {
    const search = window.location.search
    let storedValue: string | null = null
    try {
      storedValue = window.localStorage.getItem(NEWSLETTER_KEY)
      if (!shouldShowNewsletterSignup(storedValue, search)) {
        window.localStorage.setItem(NEWSLETTER_KEY, NEWSLETTER_SUBSCRIBED)
      }
    } catch {
      // Storage blocked: the row still works for this page view.
    }
    formSeenAtRef.current = Date.now()
    setState(
      shouldShowNewsletterSignup(storedValue, search) ? 'form' : 'hidden',
    )
    setConsented(hasAnalyticsConsent())

    function onConsentChange(event: Event) {
      const consent = (event as CustomEvent<{ analytics?: boolean }>).detail
      if (typeof consent?.analytics === 'boolean') {
        setConsented(consent.analytics)
        if (!consent.analytics) setConsentUnlocked(false)
        consentedHereRef.current = false
      }
    }
    window.addEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
    return () =>
      window.removeEventListener(CONSENT_CHANGE_EVENT, onConsentChange)
  }, [])

  const prepareTracking = useCallback(() => {
    if (!trackingPromiseRef.current) {
      trackingPromiseRef.current = setupZohoOptin()
        .then(() => {
          trackingReadyRef.current = true
        })
        .catch((error: unknown) => {
          trackingPromiseRef.current = undefined
          throw error
        })
    }
    return trackingPromiseRef.current
  }, [])

  useEffect(() => {
    if (state !== 'form' || !consented) return
    prepareTracking().catch(() => undefined)
  }, [state, consented, prepareTracking])

  function handleConsentUnlockChange(checked: boolean) {
    setConsentUnlocked(checked)
  }

  function finishSignup() {
    if (!pendingRef.current) return
    pendingRef.current = false
    setPending(false)
    setProgress(undefined)
    try {
      window.localStorage.setItem(NEWSLETTER_KEY, NEWSLETTER_SUBSCRIBED)
    } catch {
      // Storage blocked: the thanks state still shows for this page view.
    }
    trackEvent('newsletter_signup', {
      page: pathname,
      consented_here: consentedHereRef.current ? 'true' : 'false',
    })
    setState('thanks')
  }

  useEffect(() => {
    const form = formRef.current
    if (!form) return

    function submitEnterKeypress(event: KeyboardEvent) {
      if (event.key !== 'Enter') return
      event.preventDefault()
      event.stopPropagation()
      form?.requestSubmit()
    }

    form.addEventListener('keypress', submitEnterKeypress, true)
    return () => form.removeEventListener('keypress', submitEnterKeypress, true)
  }, [state])

  async function submitZohoForm(
    form: HTMLFormElement,
    replayInteraction: boolean,
    email: string,
  ) {
    try {
      setProgress('preparing')
      await withTimeout(
        prepareTracking(),
        8000,
        'Zoho tracking initialisation timed out',
      )
      const trackingReady = await waitForZohoOptinData(form)
      if (!trackingReady) throw new Error('Zoho view tracking did not complete')
      if (replayInteraction) {
        const loadedAt = form.querySelector('input[name="lf"]')
        if (loadedAt instanceof HTMLInputElement && formSeenAtRef.current) {
          loadedAt.value = String(formSeenAtRef.current)
        }
      }

      setProgress('recording')
      recordZohoOptinInteraction()
      const impressionReady = await waitForZohoOptinImpression()
      if (!impressionReady) {
        throw new Error('Zoho interaction tracking did not complete')
      }
      const identityChannelReady = await waitForZohoIdentityChannel()
      if (!identityChannelReady) {
        throw new Error('Zoho identity channel did not initialise')
      }

      const responsePromise = waitForZohoOptinResponse()
      const identityPromise = waitForZohoIdentitySignal(email)
      setProgress('submitting')
      submitZohoOptin()
      const response = await responsePromise
      if (!zohoOptinResponseAccepted(response)) {
        throw new Error(
          zohoOptinResponseSpamRejected(response)
            ? 'Zoho spam protection rejected the signup'
            : 'Zoho did not accept the signup',
        )
      }

      setProgress('connecting')
      const identityRecorded = await identityPromise
      if (!identityRecorded) {
        throw new Error('Zoho visitor identity was not connected')
      }
      finishSignup()
    } catch (error) {
      if (!pendingRef.current) return
      console.error('Newsletter signup failed:', error)
      pendingRef.current = false
      setPending(false)
      setProgress(undefined)
      setError(
        error instanceof Error && error.message.includes('spam protection')
          ? 'Our site spam protection rejected this signup. Please wait and try again.'
          : 'We could not confirm the newsletter signup. Please try again.',
      )
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    for (const name of ['CONTACT_EMAIL', 'LASTNAME']) {
      const field = form.elements.namedItem(name)
      if (field instanceof HTMLInputElement) field.value = field.value.trim()
    }
    const data = new FormData(form)
    const email = String(data.get('CONTACT_EMAIL') ?? '')
    if (!validZohoEmail(email)) {
      setError('Enter a valid email address.')
      document.getElementById(ids.email)?.focus()
      return
    }
    setError(undefined)
    const consentGivenHere = !consented && consentUnlocked
    const interactionAlreadyTracked = trackingReadyRef.current
    if (consentGivenHere) acceptAnalyticsConsent()
    consentedHereRef.current = consentGivenHere
    pendingRef.current = true
    setPending(true)
    setProgress('preparing')
    void submitZohoForm(form, !interactionAlreadyTracked, email)
  }

  const formEnabled = consented || consentUnlocked

  if (state === 'loading') return null

  if (state === 'hidden') {
    return (
      <div className="mt-6 w-full border-t border-slate-200 pt-6 text-center">
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
          It looks like you have already signed up — thank you! Release and
          security news will land in your inbox.
        </p>
      </div>
    )
  }

  if (state === 'thanks') {
    return (
      <div className="mt-6 flex w-full items-center justify-center gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/cowduck-lost.webp"
          alt="CowDuck preparing to send an email"
          width="320"
          height="596"
          decoding="async"
          className="h-14 w-auto"
        />
        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
          Thanks! Check your inbox to confirm your subscription.
        </p>
      </div>
    )
  }

  return (
    <div
      id={ZOHO_FORM_ROOT_ID}
      data-type="signupform"
      className="@container mt-6 w-full border-t border-slate-200 pt-6"
    >
      <div id="customForm">
        <div {...signupBodyAttributes}>
          <div className="flex flex-col items-stretch gap-3 @2xl:flex-row @2xl:flex-wrap @2xl:items-center @2xl:justify-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              Get TerminusDB release and security news
            </p>
            <form
              id="zcampaignOptinForm"
              action={ZOHO_OPTIN_ACTION}
              method="post"
              target="_zcSignup"
              ref={formRef}
              acceptCharset="UTF-8"
              noValidate
              onSubmit={handleSubmit}
              className="flex w-full flex-col gap-2 @md:flex-row @2xl:w-auto"
            >
              {Object.entries(hiddenFields).map(([name, value]) => (
                <input
                  key={name}
                  type="hidden"
                  name={name}
                  id={hiddenFieldIds[name as keyof typeof hiddenFieldIds]}
                  defaultValue={value}
                />
              ))}
              <input type="hidden" id="fieldBorder" defaultValue="" />
              <input type="hidden" id="document_domain" defaultValue="" />
              <input
                type="hidden"
                id="zc_Url"
                defaultValue="dfrn-zcmp.maillist-manage.eu"
              />
              {/* Nonzero values suppress Zoho's transient spinner popup; they are not submitted. */}
              <input
                type="hidden"
                id="new_optin_response_in"
                defaultValue="1"
              />
              <input
                type="hidden"
                id="duplicate_optin_response_in"
                defaultValue="1"
              />
              <input type="hidden" id="viewFrom" defaultValue="URL_ACTION" />
              <div id="Zc_SignupSuccess" className="sr-only" aria-hidden="true">
                <span id="signupSuccessMsg">Thank you for Signing Up</span>
              </div>
              <span id="dt_CONTACT_EMAIL" className="hidden">
                1,true,6,Lead Email,2
              </span>
              <span id="dt_LASTNAME" className="hidden">
                1,false,1,Last Name,2
              </span>
              <div className="min-w-0 flex-1 @2xl:w-56 @2xl:flex-none">
                <label htmlFor={ids.email} className="sr-only">
                  Email
                </label>
                <input
                  id={ids.email}
                  name="CONTACT_EMAIL"
                  type="email"
                  required
                  maxLength={99}
                  autoComplete="email"
                  placeholder="Email"
                  disabled={!formEnabled}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? ids.error : undefined}
                  {...signupFieldAttributes}
                  className={inputClass}
                />
              </div>
              <div className="min-w-0 flex-1 @2xl:w-40 @2xl:flex-none">
                <label htmlFor={ids.name} className="sr-only">
                  Name
                </label>
                <input
                  id={ids.name}
                  name="LASTNAME"
                  type="text"
                  maxLength={80}
                  autoComplete="name"
                  placeholder="Name"
                  disabled={!formEnabled}
                  {...signupFieldAttributes}
                  className={inputClass}
                />
              </div>
              <button
                id={joinButtonId}
                type="submit"
                disabled={!formEnabled || pending}
                className={clsx(
                  'inline-flex items-center justify-center gap-2 rounded-lg bg-sky-300 px-4 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-sky-200 focus:outline-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300/50 active:bg-sky-500',
                  'disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-slate-700 dark:disabled:text-slate-500',
                )}
              >
                {pending && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-slate-900/25 border-t-slate-900"
                  />
                )}
                {pending ? progressLabels[progress ?? 'preparing'] : 'Join'}
              </button>
            </form>
          </div>
          {!consented && (
            <div className="mt-3 flex items-start gap-2 px-1 @2xl:justify-center">
              <input
                id={consentCheckboxId}
                type="checkbox"
                checked={consentUnlocked}
                onChange={(event) =>
                  handleConsentUnlockChange(event.currentTarget.checked)
                }
                className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <label
                htmlFor={consentCheckboxId}
                className="max-w-none text-left text-xs leading-5 @2xl:max-w-xl text-slate-600 dark:text-slate-400"
              >
                I agree to the{' '}
                <a
                  href={PRIVACY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-400"
                >
                  privacy policy
                </a>{' '}
                and to analytics cookies, so I can get the newsletter.
              </label>
            </div>
          )}
          {error && (
            <p
              id={ids.error}
              className="mt-2 text-center text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
