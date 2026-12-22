import { expect, test } from '@playwright/test';
import { watch } from '../checks.ts';

/*
 * Each branch of the EDM tree has its classic (owner, 2026-12-11; lib/anthems.ts, web/edm/anthem.tsx):
 * on the branch's page a tile with why it matters and three things to listen for, on the sound map at
 * the head of the blog a point that plays it. Nothing from YouTube loads before play; then the privacy-enhanced
 * player, which the CSP allows, and one classic plays at a time.
 */

test.describe('a branch’s classic', () => {
  test.beforeEach(async ({ page }) => {
    // The player's page is YouTube's: answered here, so the check needs no network.
    await page.route('https://www.youtube-nocookie.com/**', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' }));
  });

  test('is in the branch page’s HTML, with its why and three things to hear, and plays only when asked', async ({ page, request }) => {
    const html = await (await request.get('/edm/techno')).text();
    expect(html).toMatch(/<h2[^>]*>Bài kinh điển<\/h2>/);
    expect(html).toContain('The Bells');
    expect(html).toContain('"@type":"MusicRecording"');
    expect(html).not.toContain('youtube-nocookie.com/embed');

    const problems = watch(page);
    const asked: string[] = [];
    page.on('request', (r) => { if (/youtube/.test(r.url())) asked.push(r.url()); });
    await page.goto('/edm/techno');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const classic = page.getByRole('region', { name: 'Bài kinh điển' });
    await expect(classic.getByRole('listitem')).toHaveCount(3);
    expect(asked).toEqual([]);

    await classic.getByRole('button', { name: /Phát The Bells/ }).click();
    const player = classic.locator('iframe[src^="https://www.youtube-nocookie.com/embed/S-BlgAQ7uRQ"]');
    await expect(player).toBeVisible();
    await expect(classic.getByRole('link', { name: 'Mở trên YouTube' })).toHaveAttribute('href', 'https://www.youtube.com/watch?v=S-BlgAQ7uRQ');
    expect(problems).toEqual([]);
  });

  test('plays from the sound map and from a branch’s kin, one at a time', async ({ page }) => {
    const problems = watch(page);
    await page.goto('/blog?lang=en');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const map = page.getByRole('region', { name: 'Sound map' });
    const house = map.getByRole('button', { name: 'Listen to House: Your Love' });
    await house.click();
    await expect(house).toHaveAttribute('aria-pressed', 'true');
    await expect(map.locator('iframe[src*="/embed/ottFhv0zD_8"]')).toBeVisible();
    const techno = map.getByRole('button', { name: 'Listen to Techno: The Bells' });
    await techno.click();
    await expect(map.locator('iframe[src*="/embed/S-BlgAQ7uRQ"]')).toBeVisible();
    await expect(map.locator('iframe')).toHaveCount(1);
    await expect(house).toHaveAttribute('aria-pressed', 'false');
    // A second press closes it.
    await techno.click();
    await expect(map.locator('iframe')).toHaveCount(0);

    // On a branch's page its kin's classics are lines that open the player under them.
    await page.goto('/edm/trance?lang=en');
    await page.locator('html[data-kd-session]').waitFor({ state: 'attached' });
    const kin = page.getByRole('region', { name: 'If you like Trance, try' });
    await kin.getByRole('button', { name: /Jeff Mills – The Bells/ }).click();
    await expect(kin.locator('iframe')).toHaveCount(1);
    expect(problems).toEqual([]);
  });
});
