export function isDocsZonePath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  return pathname === '/docs' || pathname.startsWith('/docs/') ||
    pathname === '/blog' || pathname.startsWith('/blog/') ||
    pathname === '/search' || pathname.startsWith('/search/')
}
