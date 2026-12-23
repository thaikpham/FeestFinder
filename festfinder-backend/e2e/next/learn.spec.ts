import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * The course (owner, 2026-12-23; festfinder-web/src/kd/web/learn, GET /learn): beside the EDM tree on
 * the blog, five stages with a page each (/blog/hoc/<stage>), every branch of the tree a lesson on its
 * own page: how to know it, its beat to take apart, its questions. What one has learnt stays on the
 * device (`ff:learn`): its ticks, the next lesson, what to review.
 */

interface Asked { id: string; q: { vi: string }; options: { vi: string }[]; answer: number }
interface Lesson { questions: Asked[]; ear: { id: string; answer: number } | null }
const lesson = async (request: APIRequestContext, id: string): Promise<Lesson> => (await request.get('/learn/' + id)).json();
const right = (q: Asked) => q.options[q.answer].vi;
const kept = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('ff:learn') ?? 'null'));
/** What the device would have kept `days` ago, or no lesson at all. */
const keep = (page: Page, value: unknown) => page.addInitScript((v) => { if (!localStorage.getItem('ff:learn')) localStorage.setItem('ff:learn', v); }, JSON.stringify(value));

async function open(page: Page, path: string) {
  const problems = watch(page);
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1 })).toBeAttached();
  await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
  return problems;
}

test.describe('the course', () => {
  test('a stage is a page of its own in every language, with its lessons, words and JSON-LD', async ({ request }) => {
    const html = await (await request.get('/blog/hoc/goc-re')).text();
    expect(html).toMatch(/<title>Gốc rễ: học các dòng nhạc EDM, chặng 1 \| FeestFinder<\/title>/);
    expect(html).toMatch(/<h1[^>]*>Gốc rễ<\/h1>/);
    expect(html).toMatch(/<link rel="alternate" hrefLang="ja" href="http:\/\/localhost:\d+\/blog\/hoc\/goc-re\?lang=ja"/);
    for (const type of ['LearningResource', 'DefinedTermSet', 'BreadcrumbList']) expect(html).toContain(`"@type":"${type}"`);
    expect(html).toContain('href="/edm/techno"');
    const en = await (await request.get('/blog/hoc/goc-re?lang=en')).text();
    expect(en).toMatch(/<h1[^>]*>The roots<\/h1>/);
    expect(en).toContain('href="/edm/techno?lang=en"');
    expect(await (await request.get('/blog/hoc/goc-re?lang=de')).text()).toMatch(/<h2[^>]*>Wichtige Begriffe<\/h2>/);
    const bare = await request.get('/blog/hoc', { maxRedirects: 0 });
    expect([bare.status(), bare.headers().location]).toEqual([307, '/blog']);
    expect((await request.get('/blog/hoc/polka')).status()).toBe(404);
  });

  test('a lesson is learnt once its questions are answered right; the tree, the course and the next lesson know it', async ({ page, request }) => {
    const { questions, ear } = await lesson(request, 'house');
    const problems = await open(page, '/edm/house');
    const trail = page.getByRole('navigation', { name: 'Đường dẫn' });
    await expect(trail.getByRole('link', { name: 'Chặng 1: Gốc rễ' })).toHaveAttribute('href', '/blog/hoc/goc-re');
    const quiz = page.getByRole('region', { name: 'Kiểm tra nhanh' });
    const ask = (q: Asked) => quiz.getByRole('group', { name: q.q.vi });

    // Wrong first: it says so, keeps what is right to itself, and lets one try again.
    const wrong = questions[0].options[(questions[0].answer + 1) % 4].vi;
    await ask(questions[0]).getByRole('button', { name: wrong, exact: true }).click();
    await expect(ask(questions[0]).getByRole('status')).toHaveText('Chưa đúng.');
    await expect(ask(questions[0]).getByRole('button', { name: wrong, exact: true })).toHaveAttribute('aria-disabled', 'true');
    for (const q of questions) {
      await ask(q).getByRole('button', { name: right(q), exact: true }).click();
      await expect(ask(q).getByRole('status')).toContainText('Đúng.');
    }
    await expect(quiz.getByText('Đã học xong bài này')).toHaveCount(0);
    await quiz.getByRole('button', { name: 'Chọn ' + 'ABC'[ear!.answer] }).click();
    await expect(quiz.getByText('Đã học xong bài này')).toBeVisible();
    const now = await kept(page);
    expect(Object.keys(now.done)).toEqual(['house']);
    // The one missed at the first try comes back the next day.
    expect(Object.keys(now.again)).toEqual([questions[0].id]);

    const next = quiz.getByRole('link', { name: /^Tiếp theo: / });
    await expect(next).toHaveAttribute('href', '/edm/breaks');
    await page.goto('/blog');
    await expect(page.getByRole('region', { name: 'Cây EDM' }).getByRole('link', { name: /^House Đã học/ })).toBeVisible();
    const course = page.getByRole('region', { name: 'Học các dòng nhạc' });
    await expect(course.getByText(/^1\/\d+ bài$/)).toBeVisible();
    await expect(course.getByRole('link', { name: /^Đã học House/ })).toBeVisible();
    await expect(course.getByRole('link', { name: /^Học tiếp: / })).toBeVisible();
    // Nothing is due on the day it was missed.
    await expect(course.getByRole('button', { name: /^Ôn lại/ })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('what was missed comes back in a review, and goes further away once it is right', async ({ page, request }) => {
    const q = (await lesson(request, 'techno')).questions[1];
    await keep(page, { done: { techno: '2026-01-01' }, tests: {}, again: { [q.id]: { at: '2026-01-02', step: 0 } }, ear: 0 });
    const problems = await open(page, '/blog');
    await page.getByRole('button', { name: 'Ôn lại 1 câu' }).click();
    const sheet = page.getByRole('dialog', { name: 'Ôn lại' });
    await sheet.getByRole('group', { name: q.q.vi }).getByRole('button', { name: right(q), exact: true }).click();
    await sheet.getByRole('button', { name: 'Tiếp', exact: true }).click();
    await expect(sheet.getByText('Đúng 1/1 câu')).toBeVisible();
    await sheet.getByRole('button', { name: 'Đóng' }).last().click();
    await expect(sheet).toHaveCount(0);
    expect((await kept(page)).again[q.id].step).toBe(1);
    await expect(page.getByRole('button', { name: /^Ôn lại/ })).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('a beat plays part by part, and one sound at a time', async ({ page }) => {
    await page.route('https://audio-ssl.itunes.apple.com/**', (r) => r.fulfill({ status: 404, body: '' }));
    const problems = await open(page, '/edm/techno');
    const beat = page.getByRole('button', { name: /^Phát nhịp Techno/ });
    await beat.click();
    await expect(beat).toHaveAttribute('aria-pressed', 'true');
    const head = page.locator('.kd-lab-head');
    await expect.poll(() => head.evaluate((el) => el.style.transform)).toMatch(/^translateX\(\d+%\)$/);
    const kick = page.getByRole('group', { name: 'Các lớp' }).getByRole('button', { name: 'Kick' });
    await kick.click();
    await expect(kick).toHaveAttribute('aria-pressed', 'false');
    await expect(beat).toHaveAttribute('aria-pressed', 'true');
    // What it is mistaken for, to compare: the first stops.
    const rival = page.getByRole('region', { name: 'Dễ nhầm với' }).getByRole('button', { name: 'Phát nhịp Trance' });
    await rival.click();
    await expect(rival).toHaveAttribute('aria-pressed', 'true');
    await expect(beat).toHaveAttribute('aria-pressed', 'false');
    await expect(head).toHaveCSS('opacity', '0');
    await rival.click();
    await expect(rival).toHaveAttribute('aria-pressed', 'false');
    expect(problems).toEqual([]);
  });

  test('a stage’s test stamps its seal at 80 %, on a phone too', async ({ page, request }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const book = await (await request.get('/learn/quiz')).json() as { lessons: (Lesson & { stage: string; short: string | null })[] };
    const answers = new Map(book.lessons.filter((l) => l.stage === 'bass').flatMap((l) => [
      ...l.questions.map((q) => [q.q.vi, right(q)] as const), ...(l.ear ? [[`Nhịp nào là ${l.short}?`, 'Chọn ' + 'ABC'[l.ear.answer]] as const] : []),
    ]));
    const problems = await open(page, '/blog/hoc/bass');
    await page.getByRole('button', { name: 'Kiểm tra chặng' }).click();
    const sheet = page.getByRole('dialog', { name: 'Kiểm tra chặng' });
    for (let i = 0; i < 10; i++) {
      const q = (await sheet.getByRole('heading', { level: 3 }).innerText()).trim();
      const options = sheet.getByRole('group').getByRole('button', { disabled: false });
      // Two wrong of ten still pass.
      if (i < 2) await options.filter({ hasNotText: answers.get(q)! }).filter({ hasText: /\S/ }).first().click();
      else await options.filter({ hasText: answers.get(q)! }).first().click();
      const go = sheet.getByRole('button', { name: 'Tiếp', exact: true });
      await expect(go).toBeEnabled();
      await go.click();
    }
    await expect(sheet.getByText('Đúng 8/10 câu')).toBeVisible();
    await expect(sheet.getByText('Đã qua chặng')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(page.locator('main .kd-seal-on')).toBeVisible();
    const now = await kept(page);
    expect(Object.keys(now.tests)).toEqual(['bass']);
    expect(Object.keys(now.again)).toHaveLength(2);
    expect(problems).toEqual([]);
  });

  test('"Đoán nhịp" plays ten beats, draws the bar when asked, and keeps the best', async ({ page }) => {
    const problems = await open(page, '/blog');
    await page.getByRole('button', { name: 'Đoán nhịp' }).click();
    const sheet = page.getByRole('dialog', { name: 'Đoán nhịp' });
    const play = sheet.getByRole('button', { name: 'Nhịp 1', exact: true });
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await expect(sheet.locator('.kd-beat-mini')).toHaveCount(0);
    await sheet.getByRole('button', { name: 'Xem nhịp' }).click();
    await expect(sheet.locator('.kd-beat-mini')).toBeVisible();
    for (let i = 0; i < 10; i++) {
      await expect(sheet.getByRole('listitem')).toHaveCount(4);
      await sheet.getByRole('listitem').first().getByRole('button').click();
      await expect(sheet.getByRole('status')).toContainText(/\d+ BPM/);
      await sheet.getByRole('button', { name: 'Tiếp', exact: true }).click();
    }
    const score = await sheet.getByText(/^Đúng \d+\/10 câu$/).innerText();
    expect((await kept(page)).ear).toBe(Number(score.match(/\d+/)![0]));
    await sheet.getByRole('button', { name: 'Thử lại' }).click();
    await expect(sheet.getByRole('button', { name: 'Nhịp 1', exact: true })).toBeVisible();
    expect(problems).toEqual([]);
  });
});
