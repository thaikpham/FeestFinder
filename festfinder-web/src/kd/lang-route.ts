/**
 * The [lang] folders (next.config.ts rewrites /e/x?lang=zh to /e/x/zh): one route draws a page in
 * every language of copy/lines. Vietnamese is the page itself and English has an /en folder.
 * A code that is not one of those languages is a 404.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { LINE_LANGS, type Lang } from './langs';

const of = async (params: Promise<{ lang: string }>): Promise<Lang> => {
  const { lang } = await params;
  return LINE_LANGS.find((l) => l === lang) ?? notFound();
};

/** Every language, for a page the build renders ahead; the pages of one event, artist or city render on their first visit. */
export const everyLineLang = () => LINE_LANGS.map((lang) => ({ lang }));

/** A route's page, from what draws it in one language. */
export const pageIn = <P extends object>(draw: (lang: Lang) => (props: { params: Promise<P & { lang: string }>; searchParams: Promise<never> }) => ReactNode | Promise<ReactNode>) =>
  async (props: { params: Promise<P & { lang: string }>; searchParams: Promise<never> }) => draw(await of(props.params))(props);

/** A route's head, from what writes it in one language. */
export const headIn = <P extends object>(write: (lang: Lang) => (props: { params: Promise<P & { lang: string }> }) => Metadata | Promise<Metadata>) =>
  async (props: { params: Promise<P & { lang: string }> }) => write(await of(props.params))(props);
