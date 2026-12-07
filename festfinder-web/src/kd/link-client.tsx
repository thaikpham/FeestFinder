'use client';
/**
 * A link to a page of this app that prefetches it on intent (owner, 2026-10-22): once, when a
 * pointer comes over it, a finger touches it or it takes focus, never because it came into sight.
 * A page full of cards fetches nothing for them until someone reaches for one. kd/link.tsx picks it.
 * SightLink is the one exception, for the five places of the bar: it prefetches once, when the link
 * first comes into sight, with its own observer (Next's would ask again on every change of address).
 */
import NextLink from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';

export type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string; scroll?: boolean; children?: ReactNode };

type Router = ReturnType<typeof useRouter>;

/** Each address is asked for once per page load, however many links point at it. */
const warmed = new Set<string>();

function warm(router: Router, href: string) {
  if (warmed.has(href)) return;
  warmed.add(href);
  router.prefetch(href);
}

export function IntentLink({ href, onPointerEnter, onTouchStart, onFocus, ...rest }: LinkProps) {
  const router = useRouter();
  return (
    <NextLink
      href={href}
      prefetch={false}
      onPointerEnter={(e) => { onPointerEnter?.(e); warm(router, href); }}
      onTouchStart={(e) => { onTouchStart?.(e); warm(router, href); }}
      onFocus={(e) => { onFocus?.(e); warm(router, href); }}
      {...rest}
    />
  );
}

export function SightLink({ href, ...rest }: LinkProps) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || warmed.has(href) || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      warm(router, href);
    }, { rootMargin: '200px' });
    io.observe(el);
    return () => io.disconnect();
  }, [href, router]);
  return <NextLink ref={ref} href={href} prefetch={false} {...rest} />;
}
