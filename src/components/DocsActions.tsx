import { GitHubEditButton } from '@/components/GitHubEditButton'
import { GitHubIssueButton } from '@/components/GitHubIssueButton'
import { OpenInAI } from '@/components/OpenInAI'
import { PageFeedback } from '@/components/PageFeedback'

export function DocsActions({ hasRawMarkdown = true, compact = false }: { hasRawMarkdown?: boolean; compact?: boolean }) {
  return (
    <div className={compact ? 'space-y-3 text-sm' : 'flex flex-wrap items-center justify-center gap-4'}>
      <OpenInAI hasRawMarkdown={hasRawMarkdown} />
      <div className={compact ? 'grid gap-1' : 'contents'}>
        <GitHubEditButton />
        <GitHubIssueButton />
      </div>
      <PageFeedback compact={compact} showNewsletter={!compact} />
    </div>
  )
}
