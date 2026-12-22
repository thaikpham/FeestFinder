'use client';
/**
 * Every line of the public pages in every language of the site, on one page (design v2 phase 15): what a
 * native speaker reviews, and what `scripts/check-copy.ts` holds complete. "Tải CSV" gives the
 * table as a file to send; `npm run copy:import` reads the corrections back.
 */
import { useMemo, useState } from 'react';
import { DownloadSimpleIcon } from '@phosphor-icons/react/ssr';
import * as COMMON_COPY from './copy';
import { LANG_NAME } from './copy';
import { LINE_LANGS, type LineLang } from './langs';
import * as SIGN_IN_COPY from './sign-in-copy';
import { Button } from './ui/actions';
import { Row, Table } from './ui/shell';
import * as ABOUT_COPY from './web/about/copy';
import * as ARTIST_COPY from './web/artist/copy';
import * as WEB_COPY from './web/copy';
import * as DIRECTORY_COPY from './web/directory/copy';
import * as EVENT_COPY from './web/event/copy';
import * as LIST_COPY from './web/list/copy';
import * as PRIVACY_COPY from './web/privacy/copy';

const COLS = 'minmax(160px,1fr) minmax(160px,1fr) minmax(160px,1fr)';
const isPair = (v: unknown): v is { en: string; vi: string } => !!v && typeof v === 'object' && typeof (v as { en?: unknown }).en === 'string' && typeof (v as { vi?: unknown }).vi === 'string';

/** The dictionaries of the public pages, flattened to their lines. */
function lines(): { en: string; vi: string; from: string }[] {
  const out = new Map<string, { en: string; vi: string; from: string }>();
  const mods: [string, Record<string, unknown>][] = [['copy', COMMON_COPY], ['sign-in', SIGN_IN_COPY], ['web', WEB_COPY], ['list', LIST_COPY], ['event', EVENT_COPY], ['artist', ARTIST_COPY], ['directory', DIRECTORY_COPY], ['about', ABOUT_COPY], ['privacy', PRIVACY_COPY]];
  for (const [from, mod] of mods) {
    for (const dict of Object.values(mod)) {
      if (!dict || typeof dict !== 'object') continue;
      for (const v of Object.values(dict as Record<string, unknown>)) if (isPair(v) && !out.has(v.en)) out.set(v.en, { en: v.en, vi: v.vi, from });
    }
  }
  return [...out.values()];
}

const cell = (s: string) => (/[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);

export function Microcopy({ all }: { all: Record<LineLang, Record<string, string>> }) {
  const [on, setOn] = useState<LineLang>('zh');
  const rows = useMemo(lines, []);
  const download = () => {
    const head = ['English (khóa)', 'Tiếng Việt', ...LINE_LANGS.map((l) => `${LANG_NAME[l]} (${l})`), 'Ghi chú / bản sửa của người rà soát'];
    const body = rows.map((r) => [r.en, r.vi, ...LINE_LANGS.map((l) => all[l][r.en] ?? ''), ''].map(cell).join(','));
    const blob = new Blob(['﻿' + [head.map(cell).join(','), ...body].join('\n') + '\n'], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'feestfinder-microcopy.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="flex flex-col gap-4">
      <Button className="self-start" onClick={download}><DownloadSimpleIcon size={16} aria-hidden="true" />Tải CSV</Button>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Ngôn ngữ">
        {LINE_LANGS.map((l) => <button key={l} type="button" className="kd-chip" aria-pressed={on === l} onClick={() => setOn(l)} lang={l}>{LANG_NAME[l]}</button>)}
      </div>
      <Table label="Microcopy" cols={COLS} fold="lg" head={['English', 'Tiếng Việt', LANG_NAME[on]]}>
        {rows.map((r) => (
          <Row key={r.en} cols={COLS} className="py-1.5">
            <span role="cell" className="kd-s text-fg-1">{r.en}</span>
            <span role="cell" className="kd-s text-fg-1">{r.vi}</span>
            <span role="cell" className="kd-s" lang={on}>{all[on][r.en] ?? '—'}</span>
          </Row>
        ))}
      </Table>
    </div>
  );
}
