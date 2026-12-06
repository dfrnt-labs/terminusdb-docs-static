import { GitHubEditButton } from '@/components/GitHubEditButton'
import { GitHubIssueButton } from '@/components/GitHubIssueButton'
import { AiActionsMenu } from '@/components/AiActionsMenu'
import { PageFeedback } from '@/components/PageFeedback'
import { NewsletterSignup } from '@/components/NewsletterSignup'

export function DocsActions({ hasRawMarkdown = true, compact = false }: { hasRawMarkdown?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <nav aria-label="Page actions" className="space-y-1 text-sm">
        <PageFeedback compact showNewsletter={false} />
        <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
          <div className="px-2 py-1"><AiActionsMenu hasRawMarkdown={hasRawMarkdown} align="left" side="top" /></div>
          <GitHubEditButton />
          <GitHubIssueButton />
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
