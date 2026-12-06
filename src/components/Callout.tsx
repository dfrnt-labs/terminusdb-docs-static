import clsx from 'clsx'

import { Icon } from '@/components/Icon'

const styles = {
  note: {
    container:
      'bg-sky-50 dark:bg-slate-800/60 dark:ring-1 dark:ring-slate-300/10',
    title: 'text-sky-900 dark:text-sky-200',
    body: 'text-sky-800 [--tw-prose-background:var(--color-sky-50)] prose-a:text-sky-900 prose-code:text-sky-900 prose-strong:text-sky-900 dark:text-slate-300 dark:prose-code:text-slate-300 dark:prose-strong:text-slate-200',
  },
  warning: {
    container:
      'bg-amber-50 dark:bg-slate-800/60 dark:ring-1 dark:ring-slate-300/10',
    title: 'text-amber-900 dark:text-amber-500',
    body: 'text-amber-800 [--tw-prose-underline:var(--color-amber-400)] [--tw-prose-background:var(--color-amber-50)] prose-a:text-amber-900 prose-code:text-amber-900 dark:text-slate-300 dark:[--tw-prose-underline:var(--color-sky-700)] dark:prose-code:text-slate-300 dark:prose-strong:text-white',
  },
}

const icons = {
  note: (props: { className?: string }) => <Icon icon="lightbulb" {...props} />,
  warning: (props: { className?: string }) => (
    <Icon icon="warning" color="amber" {...props} />
  ),
}

export function Callout({
  title,
  children,
  type = 'note',
}: {
  title: string
  children: React.ReactNode
  type?: keyof typeof styles
}) {
  let IconComponent = icons[type]

  return (
    <div className={clsx('-mx-4 my-6 rounded-none border-y border-slate-200/60 p-4 sm:mx-0 sm:my-8 sm:rounded-xl sm:border-none sm:p-6 overflow-hidden dark:border-slate-700/60', styles[type].container)}>
      <div className="flex items-center gap-2.5">
        <div className="flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-white/60 text-sky-700 dark:bg-slate-950/40 dark:text-sky-300">
          <IconComponent className="h-4.5 w-4.5" />
        </div>
        <p className={clsx('not-prose m-0 font-display text-base leading-6 sm:text-xl sm:leading-7', styles[type].title)}>
          {title}
        </p>
      </div>
      <div className={clsx('prose prose-sm mt-3 max-w-none', styles[type].body)}>
        {children}
      </div>
    </div>
  )
}
