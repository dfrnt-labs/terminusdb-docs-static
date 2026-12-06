'use client'

import React from 'react'

function textOf(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(' ')
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children)
  return ''
}

export function TableWrapper({ children }: { children: React.ReactNode }) {
  const text = textOf(children)
  const hideAccessoryColumns = text.includes('Time') && text.includes('What you need')

  return (
    <div className="overflow-x-auto overscroll-none -mx-4 px-4 sm:mx-0 sm:px-0 my-6">
      <table className={hideAccessoryColumns ? 'min-w-full docs-table-accessory-mobile' : 'min-w-full'}>
        {children}
      </table>
    </div>
  )
}
