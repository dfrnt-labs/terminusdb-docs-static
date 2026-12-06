import { GitHubEditButton } from '@/components/GitHubEditButton'
import { GitHubIssueButton } from '@/components/GitHubIssueButton'
import { OpenInAI } from '@/components/OpenInAI'
import { AiActionsMenu } from '@/components/AiActionsMenu'
import { PageFeedback } from '@/components/PageFeedback'
import { NewsletterSignup } from '@/components/NewsletterSignup'

export function DocsActions({ hasRawMarkdown = true, compact = false }: { hasRawMarkdown?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <nav aria-label="Page actions" className="space-y-1 text-sm">
        <PageFeedback compact showNewsletter={false} />
        <div className="border-t border-slate-200 pt-2 dark:border-slate-700">
          <div className="px-2 py-1"><AiActionsMenu hasRawMarkdown={hasRawMarkdown} /></div>
          <GitHubEditButton />
          <GitHubIssueButton />
        </div>
      </nav>
    )
  }

  return (
    <footer className="mt-10 border-t border-slate-200 pt-5 dark:border-slate-800">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <OpenInAI hasRawMarkdown={hasRawMarkdown} />
        <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
          <PageFeedback compact showNewsletter={false} />
          <GitHubEditButton />
          <GitHubIssueButton />
        </div>
      </div>
      <NewsletterSignup />
    </footer>
  )
}
