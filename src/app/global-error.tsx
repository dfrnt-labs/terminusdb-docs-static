'use client'

import { ErrorRecovery } from '@/components/ErrorRecovery'
import { PlausibleAnalytics } from '@/components/PlausibleAnalytics'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full bg-white dark:bg-slate-900">
        <ErrorRecovery error={error} reset={reset} boundary="global" />
        <PlausibleAnalytics />
      </body>
    </html>
  )
}
