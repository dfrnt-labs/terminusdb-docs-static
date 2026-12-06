import { GitHubEditButton } from '@/components/GitHubEditButton'
import { GitHubIssueButton } from '@/components/GitHubIssueButton'
import { AiActionsMenu } from '@/components/AiActionsMenu'
import { PageFeedback } from '@/components/PageFeedback'
import { NewsletterSignup } from '@/components/NewsletterSignup'

export function DocsActions({ hasRawMarkdown = true, compact = false }: { hasRawMarkdown?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <nav aria-label="Page actions" className="text-sm">
        <div className="-mx-2 flex items-center gap-0.5">
          <PageFeedback compact showNewsletter={false} />
          <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700" aria-hidden="true" />
          <GitHubIssueButton iconOnly />
        </div>
        <div className="-mx-2 mt-2 flex flex-col gap-0.5 border-t border-slate-200/70 pt-2 dark:border-slate-800">
          <AiActionsMenu hasRawMarkdown={hasRawMarkdown} align="left" side="top" variant="link" />
          <GitHubEditButton />
        </div>
      </nav>
    )
  }

  return (
    <footer className="mt-10 border-t border-slate-200 pt-5 dark:border-slate-800">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Was this helpful?</span>
          <PageFeedback compact showNewsletter={false} />
        </div>
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <AiActionsMenu hasRawMarkdown={hasRawMarkdown} align="left" />
          <GitHubEditButton />
          <GitHubIssueButton />
        </div>
      </div>
      <NewsletterSignup />
    </footer>
  )
}
