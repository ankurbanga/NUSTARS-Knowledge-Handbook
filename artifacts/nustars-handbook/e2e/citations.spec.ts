import { test, expect } from './helpers';
import type { BrowserContext, Page } from '@playwright/test';

// Clipboard behavior: success announces; denial reveals a selected read-only fallback.
async function grant(context: BrowserContext) {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
}
async function deny(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
  });
}
async function openEvidence(page: Page, isMobile: boolean) {
  await page.goto('/c/fins');
  if (isMobile) {
    await page.getByTestId('button-mobile-cell-count-2023-24').click();
    return page.getByRole('dialog', { name: 'Number of fins', exact: true });
  }
  await page.locator('.value-cell').first().click();
  return page.getByTestId('panel-evidence');
}

test('copy quote succeeds and is announced in the evidence panel or sheet', async ({ page, context, isMobile }) => {
  await grant(context);
  await page.addInitScript(() => {
    (window as any).__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t: string) => { (window as any).__copied.push(t); return Promise.resolve(); } } });
  });
  const panel = await openEvidence(page, isMobile);
  const copy = panel.locator('.copy-button').first();
  await expect(copy).toBeVisible();
  const quote = (await panel.locator('.evidence blockquote, .evidence > p, .evidence table').first().innerText()).trim();
  await copy.click();
  await expect(panel.locator('.copy-status').first()).toContainText('copied to the clipboard');
  const copied = await page.evaluate(() => (window as any).__copied as string[]);
  expect(copied).toHaveLength(1);
  if (!(await panel.locator('.evidence table').count())) expect(copied[0].replace(/\s+/g, ' ').trim()).toBe(quote.replace(/\s+/g, ' '));
});

test('denied clipboard shows a selected read-only fallback', async ({ page, isMobile }) => {
  await deny(page);
  const panel = await openEvidence(page, isMobile);
  await panel.locator('.copy-button').first().click();
  await expect(panel.locator('.copy-status').first()).toContainText('Could not copy');
  const area = panel.locator('.copy-fallback textarea').first();
  await expect(area).toBeVisible();
  await expect(area).toHaveAttribute('readonly', '');
  await expect(area).toBeFocused();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('photo caption copy includes panel captions exactly', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__copied = [];
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t: string) => { (window as any).__copied.push(t); return Promise.resolve(); } } });
  });
  await page.goto('/c/fins#media');
  const block = page.getByTestId('copy-caption-fins-deflection-testing');
  await block.getByRole('button', { name: /Copy caption and panel captions/ }).click();
  await expect(page.getByTestId('copy-caption-fins-deflection-testing-status')).toContainText('Caption copied');
  const copied = await page.evaluate(() => (window as any).__copied as string[]);
  expect(copied[0]).toBe('Fin deflection testing setup and load application configuration.\n(a) Fin Assembly Deflection Testing Setup\n(b) Fin Assembly Deflection Testing with 151.5 lbf Applied');
  for (const [id, caption] of [
    ['sl25-fin-clamp-subassembly', 'Figure 3.17: Fin Clamp Subassembly Drawing'],
    ['sl25-fin-system-assembly', 'Figure 3.18: Fin System Assembly'],
  ]) {
    await page.getByTestId(`copy-caption-${id}-button`).click();
    await expect(page.getByTestId(`copy-caption-${id}-status`)).toContainText('Caption copied');
    expect(await page.evaluate(() => (window as any).__copied.at(-1))).toBe(caption);
  }
});

test('citation locations are explicit and links carry no page fragment', async ({ page }) => {
  await page.goto('/c/fins');
  await expect(page.getByTestId('text-source-help')).toHaveCount(1);
  const media = page.getByTestId('text-media-location-fins-manufactured-assembly');
  await expect(media).toContainText('Team 84 Project Technical Report');
  await expect(media).toContainText('Figure 5');
  const photoLink = page.getByRole('link', { name: /Open photo figure in Drive/ }).first();
  await expect(photoLink).not.toHaveAttribute('href', /#page=/);
  await page.goto('/');
  await expect(page.getByTestId('text-source-help')).toHaveCount(1);
  for (const link of await page.locator('.rocket-dimensions > a').all()) {
    await expect(link).not.toHaveAttribute('href', /#page=/);
    await expect(link).toHaveAttribute('aria-label', /Source: .*Drive may open at the first page/);
  }
});
