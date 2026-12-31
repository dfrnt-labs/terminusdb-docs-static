'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

// Vendored from npm asciinema-player 3.19.0 (dist/bundle), Apache-2.0.
import './asciinema-player.css'

declare global {
  interface Window {
    AsciinemaPlayer?: {
      create: (
        src: string,
        el: HTMLElement,
        opts?: Record<string, unknown>,
      ) => { dispose: () => void }
    }
  }
}

export function IntroCastPlayer({ src }: { src: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!loaded || !ref.current || !window.AsciinemaPlayer) return
    const player = window.AsciinemaPlayer.create(src, ref.current, {
      cols: 100,
      rows: 30,
      fit: 'width',
      idleTimeLimit: 3,
      controls: true,
    })
    return () => player.dispose()
  }, [loaded, src])

  return (
    <>
      <Script
        src="/vendor/asciinema-player/asciinema-player.min.js"
        strategy="afterInteractive"
        onReady={() => setLoaded(true)}
      />
      <div ref={ref} />
    </>
  )
}
