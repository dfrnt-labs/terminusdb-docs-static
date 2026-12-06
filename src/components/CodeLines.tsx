import { Fragment } from 'react'
import type { Token, TokenOutputProps } from 'prism-react-renderer'

type GetTokenProps = (input: { token: Token }) => TokenOutputProps

/**
 * Token lines with a non-selectable gutter. Copy buttons use source text, so
 * line numbers never enter copied examples; user-select none protects manual
 * selection as well.
 */
export function NumberedCodeLines({
  tokens,
  getTokenProps,
}: {
  tokens: Token[][]
  getTokenProps: GetTokenProps
}) {
  return (
    <>
      {tokens.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          <span
            aria-hidden="true"
            className="sticky left-0 z-10 block min-h-5 select-none border-r border-slate-800 bg-slate-950 pr-2 pl-3 text-right font-mono leading-5 text-slate-600"
          >
            {lineIndex + 1}
          </span>
          <span className="block min-h-5 px-3 leading-5 whitespace-pre">
            {line
              .filter((token) => !token.empty)
              .map((token, tokenIndex) => (
                <span key={tokenIndex} {...getTokenProps({ token })} />
              ))}
          </span>
        </Fragment>
      ))}
    </>
  )
}

export const numberedPreClass =
  '!m-0 !rounded-none !bg-slate-950 !text-xs overflow-x-auto overflow-y-visible sm:max-h-72 sm:overflow-y-auto'

export const numberedCodeClass =
  'grid w-fit min-w-full grid-cols-[auto_1fr] py-3'

export const numberedCompactCodeClass =
  'grid w-fit min-w-full grid-cols-[auto_1fr]'
