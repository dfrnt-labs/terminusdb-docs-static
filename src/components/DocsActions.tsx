import { GitHubEditButton } from '@/components/GitHubEditButton'
import { GitHubIssueButton } from '@/components/GitHubIssueButton'
import { OpenInAI } from '@/components/OpenInAI'
import { PageFeedback } from '@/components/PageFeedback'

export function DocsActions({ hasRawMarkdown = true, compact = false }: { hasRawMarkdown?: boolean; compact?: boolean }) {
  if (compact) {
    return (
      <div className="space-y-3 text-sm">
        <OpenInAI hasRawMarkdown={hasRawMarkdown} />
        <div className="grid gap-1">
          <GitHubEditButton />
          <GitHubIssueButton />
        </div>
        <PageFeedback compact showNewsletter={false} />
      </div>
    )
  }

  return (
    <footer className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-800">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <OpenInAI hasRawMarkdown={hasRawMarkdown} />
        <div className="ml-auto flex flex-wrap items-center gap-1">
          <GitHubEditButton />
          <GitHubIssueButton />
        </div>
      </div>
      <PageFeedback />
    </footer>
  )
}
