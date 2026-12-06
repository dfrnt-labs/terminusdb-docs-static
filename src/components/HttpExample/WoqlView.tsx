"use client"

import { Fragment } from "react"
import { Highlight, themes } from "prism-react-renderer"
import { NumberedCodeLines, numberedCodeClass } from "@/components/CodeLines"

interface WoqlViewProps {
  code: string
}

/**
 * Renders WOQL/JS TypeScript code with syntax highlighting.
 * Display-only — no execution, no localStorage dependency (no mounted guard needed).
 */
export function WoqlView({ code }: WoqlViewProps) {
  return (
    <Highlight
      code={code}
      language="typescript"
      theme={themes.vsDark}
    >
      {({ className, style, tokens, getTokenProps }) => (
        <pre
          className={`${className} !m-0 !rounded-none !bg-slate-950 !p-0 overflow-x-auto overflow-y-visible sm:max-h-72 sm:overflow-y-auto`}
          style={style}
        >
          <code className={numberedCodeClass}>
                    <NumberedCodeLines tokens={tokens} getTokenProps={getTokenProps} />
                  </code>
        </pre>
      )}
    </Highlight>
  )
}
