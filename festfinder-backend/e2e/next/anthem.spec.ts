import { expect, test, type Page } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * Each branch of the EDM tree has its classic (owner, 2026-12-11; lib/anthems.ts, web/edm/anthem.tsx):
 * on the branch's page a tile with why it matters and three things to listen for, on the sound map at
 * the head of the blog a point that plays it. It plays in place (owner, 2026-12-23): Apple Music's
 * preview, the sound alone, no player on the page; nothing loads before play, one plays at a time.
 */

/** Eight seconds of silence: the preview, answered here, so the check needs no network. */
const wav = (() => {
  const rate = 8000, n = rate * 8, b = Buffer.alloc(44 + n, 128);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  return b;
})();

/** Every request a classic could make: Apple's and YouTube's. */
async function listen(page: Page, answer: 'plays' | 'fails' = 'plays'): Promise<string[]> {
  const asked: string[] = [];
  page.on('request', (r) => { if (/youtube|apple\.com/.test(r.url())) asked.push(r.url()); });
  await page.route('https://audio-ssl.itunes.apple.com/**', (r) => (answer === 'plays' ? r.fulfill({ contentType: 'audio/wav', body: wav }) : r.fulfill({ status: 404, body: '' })));
  return asked;
}

test.describe('a branch’s classic', () => {
  test('is in the branch page’s HTML, with its why and three things to hear, and plays only when asked', async ({ page, request }) => {
    const html = await (await request.get('/edm/techno')).text();
    expect(html).toMatch(/<h2[^>]*>Bài kinh điển<\/h2>/);
    expect(html).toContain('The Bells');
    expect(html).toContain('"@type":"MusicRecording"');
    expect(html).not.toContain('youtube-nocookie.com/embed');

    const problems = watch(page);
    const asked = await listen(page);
    await page.goto('/edm/techno');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const classic = page.getByRole('region', { name: 'Bài kinh điển' });
    await expect(classic.getByRole('listitem')).toHaveCount(3);
    // The whole record, where it is.
    await expect(classic.getByRole('link', { name: 'Apple Music: Jeff Mills – The Bells' })).toHaveAttribute('href', /^https:\/\/geo\.music\.apple\.com\/album\/\d+\?i=\d+$/);
    await expect(classic.getByRole('link', { name: 'Mở trên YouTube' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=S-BlgAQ7uRQ');
    expect(asked).toEqual([]);

    const play = classic.getByRole('button', { name: /Phát The Bells/ });
    const before = await classic.boundingBox();
    await play.click();
    await expect.poll(() => asked.length).toBeGreaterThan(0);
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    expect(await classic.boundingBox(), 'nothing on the page moves').toEqual(before);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(asked.every((u) => u.startsWith('https://audio-ssl.itunes.apple.com/'))).toBe(true);
    expect(problems).toEqual([]);
  });

  test('plays from the sound map and from a branch’s kin, one at a time, with no player on the page', async ({ page }) => {
    const problems = watch(page);
    await listen(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/blog?lang=en');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const map = page.getByRole('region', { name: 'Sound map' });
    const before = await map.boundingBox();
    const house = map.getByRole('button', { name: 'Listen to House: Your Love' });
    await house.click();
    await expect(house).toHaveAttribute('aria-pressed', 'true');
    await expect(map.getByRole('link', { name: 'Apple Music: Frankie Knuckles – Your Love' })).toBeVisible();
    const techno = map.getByRole('button', { name: 'Listen to Techno: The Bells' });
    await techno.click();
    await expect(techno).toHaveAttribute('aria-pressed', 'true');
    await expect(house).toHaveAttribute('aria-pressed', 'false');
    await expect(map.getByRole('link', { name: /^Apple Music/ })).toHaveCount(1);
    expect(await map.boundingBox(), 'nothing on the page moves').toEqual(before);
    // A second press stops it.
    await techno.click();
    await expect(techno).toHaveAttribute('aria-pressed', 'false');
    await expect(map.getByRole('link', { name: /^Apple Music/ })).toHaveCount(0);
    await expect(page.locator('iframe')).toHaveCount(0);

    // On a branch's page its kin's classics are lines that play in place.
    await page.goto('/edm/trance?lang=en');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const kin = page.getByRole('region', { name: 'If you like Trance, try' });
    const bells = kin.getByRole('button', { name: /Jeff Mills – The Bells/ });
    await bells.click();
    await expect(bells).toHaveAttribute('aria-pressed', 'true');
    await expect(kin.locator('iframe')).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('says so when the preview does not come', async ({ page }) => {
    await listen(page, 'fails');
    await page.goto('/edm/techno');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const play = page.getByRole('button', { name: /Phát The Bells/ });
    await play.click();
    await expect(page.getByText('Đã có lỗi xảy ra')).toBeVisible();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });
});
