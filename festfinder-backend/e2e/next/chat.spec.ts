import { expect, test, type Page } from '@playwright/test';
import { signInWith, watch } from '../checks.ts';
import { ACCOUNTS } from './routes.ts';

/*
 * The event page's chat (owner, 2026-12-11; web/event/chat.tsx, the API's routes/chat.ts): the
 * night's room and its style's in tabs, read by anyone, written by people signed in, and what one
 * person sends reaching another's open page within a few seconds.
 */

const chat = (page: Page) => page.getByRole('region', { name: 'Chat' });

async function openChat(page: Page) {
  await page.goto('/e/ravo');
  await page.locator('#chat').scrollIntoViewIfNeeded();
  await expect(chat(page).getByRole('tab', { name: 'Đêm này' })).toBeVisible();
}

test('a visitor reads both rooms and is asked to sign in to write', async ({ page }) => {
  const problems = watch(page);
  await openChat(page);
  const box = chat(page);
  await expect(box.getByRole('tab', { name: 'Đêm này' })).toHaveAttribute('aria-selected', 'true');
  await expect(box.getByText('Nhớ mang nút tai và sạc dự phòng mọi người ơi')).toBeVisible();
  await expect(box.getByRole('textbox')).toHaveCount(0);
  await expect(box.getByRole('button', { name: 'Đăng nhập để chat' })).toBeVisible();

  // The style's room, shared by every techno night; the arrows move along the tabs.
  await box.getByRole('tab', { name: 'Đêm này' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(box.getByRole('tab', { name: 'Techno' })).toHaveAttribute('aria-selected', 'true');
  await expect(box.getByText('Ai thích hard techno thì hú mình nhé')).toBeVisible();
  expect(problems).toEqual([]);
});

test('a signed-in fan sends, and another open page shows it within seconds', async ({ browser }) => {
  const readerCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const reader = await readerCtx.newPage();
  await openChat(reader);

  const fanCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const fan = await fanCtx.newPage();
  await signInWith(fan, ACCOUNTS.fan);
  const problems = watch(fan);
  await openChat(fan);
  const line = `Hẹn cổng chính lúc 17:00 · ${Date.now() % 100000}`;
  const box = chat(fan);
  await box.getByRole('textbox', { name: 'Viết tin nhắn' }).fill(line);
  await box.getByRole('button', { name: 'Gửi' }).click();
  await expect(box.getByText(line)).toBeVisible();
  await expect(box.getByRole('textbox', { name: 'Viết tin nhắn' })).toHaveValue('');
  await expect(box.getByRole('button', { name: 'Xoá' }).last()).toBeVisible();

  await expect(chat(reader).getByText(line)).toBeVisible({ timeout: 15_000 });

  // Taking it down.
  await box.getByRole('button', { name: 'Xoá' }).last().click();
  await expect(box.getByText(line)).toHaveCount(0);
  expect(problems).toEqual([]);
  await Promise.all([readerCtx.close(), fanCtx.close()]);
});
