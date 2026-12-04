'use client'

import { useId, useRef, type ReactNode } from 'react'

import { buttonClass } from '@/components/Button'

export function TutorialDialog({
  title,
  buttonLabel = 'Open tutorial',
  children,
}: {
  title: string
  buttonLabel?: string
  children: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  return (
    <>
      <button
        type="button"
        className={buttonClass('primary', 'md', 'my-4')}
        onClick={() => dialogRef.current?.showModal()}
      >
        {buttonLabel}
      </button>
      <dialog
        ref={dialogRef}
        className="fixed top-1/2 left-1/2 m-0 flex h-[min(85vh,52rem)] w-[min(92vw,60rem)] max-w-none -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-slate-200 bg-white shadow-2xl backdrop:bg-black/50 open:flex dark:border-slate-700 dark:bg-slate-900"
        aria-labelledby={titleId}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <p id={titleId} className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </p>
          <button
            type="button"
            className={buttonClass('secondary-outline', 'sm')}
            onClick={() => dialogRef.current?.close()}
            aria-label="Close tutorial"
          >
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </dialog>
    </>
  )
}
