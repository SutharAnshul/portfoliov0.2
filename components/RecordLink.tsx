import Link from 'next/link'
import type { AnchorHTMLAttributes } from 'react'
import type { CaseStudy } from '@/lib/types'

/**
 * A link to a record, whichever way the record is served.
 *
 * Most are routes, and get next/link. A standalone one is a page of its own in
 * public/work, which the router can neither prefetch nor move to in place, so
 * it gets a plain anchor and an ordinary page load.
 */
export function RecordLink({
  study,
  ...rest
}: { study: CaseStudy } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const href = `/work/${study.slug}`
  return study.standalone ? <a href={href} {...rest} /> : <Link href={href} {...rest} />
}
