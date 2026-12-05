const chunkErrorMessages = [
  'Loading chunk',
  'Loading CSS chunk',
  'Failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'Importing a module script failed',
]

export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false
  const value = error as { name?: unknown; message?: unknown }
  const message =
    typeof error === 'string'
      ? error
      : typeof value.message === 'string'
        ? value.message
        : ''
  const name =
    typeof error === 'object' && typeof value.name === 'string'
      ? value.name
      : ''

  return (
    name === 'ChunkLoadError' ||
    chunkErrorMessages.some((part) => message.includes(part))
  )
}

export function reloadOnceForChunkError(error: unknown): boolean {
  if (!isChunkLoadError(error) || typeof window === 'undefined') return false

  const key = `tdb-chunk-reload:${window.location.pathname}${window.location.search}`
  try {
    if (window.sessionStorage.getItem(key)) return false
    window.sessionStorage.setItem(key, '1')
  } catch {
    return false
  }

  window.location.reload()
  return true
}
