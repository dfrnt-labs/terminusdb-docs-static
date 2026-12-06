import { Icon } from '@/components/Icon'

const frame =
  '-mx-4 my-6 border-y border-sky-500/25 bg-sky-50 p-4 sm:mx-0 sm:rounded-xl sm:border sm:p-5 dark:border-sky-500/30 dark:bg-slate-800/60 dark:ring-1 dark:ring-slate-300/10'

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className={frame}>
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
          <Icon icon="lightbulb" className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

/**
 * Shared prerequisites callout for tutorial pages.
 */
export function Prerequisites({ variant = 'docker' }: { variant?: string }) {
  if (variant === 'simple') {
    return (
      <Shell>
        <p className="m-0 text-sm font-semibold text-sky-950 dark:text-sky-200">Prerequisites</p>
        <ul className="mt-2 mb-0 space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
          <li>
            TerminusDB running locally — see{' '}
            <a className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-300" href="/docs/install-terminusdb-as-a-docker-container/">Docker setup</a>{' '}
            for instructions
          </li>
        </ul>
      </Shell>
    )
  }

  return (
    <Shell>
      <p className="m-0 text-sm font-semibold text-sky-950 dark:text-sky-200">Prerequisites</p>
      <ul className="mt-2 mb-0 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
        <li>
          <strong className="font-semibold text-slate-950 dark:text-white">Docker</strong> installed and running — see{' '}
          <a className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-300" href="/docs/install-terminusdb-as-a-docker-container/">Install with Docker</a>{' '}
          for setup instructions
        </li>
        <li>An HTTP client (curl examples throughout; any HTTP tool works)</li>
      </ul>
      <p className="mt-3 mb-0 text-sm leading-6 text-slate-700 dark:text-slate-300">
        <strong className="font-semibold text-slate-950 dark:text-white">Prefer not to use Docker?</strong> Install via{' '}
        <a className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-300" href="https://snapcraft.io/terminusdb">snap</a> (Linux) or{' '}
        <a className="font-medium text-sky-700 underline underline-offset-2 dark:text-sky-300" href="/docs/install-terminusdb-from-source-code/">build from source</a> (Linux/macOS).
      </p>
    </Shell>
  )
}
