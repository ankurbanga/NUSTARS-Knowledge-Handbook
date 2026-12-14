import { test, expect, searchFor, expectArrival, expectDriveLink } from './helpers';

test('value sheet traps focus and restores the opener after close, Escape and backdrop', async ({ page }) => {
  await page.goto('/c/fins');
  const opener = page.getByTestId('button-mobile-cell-count-2023-24');
  const sheet = page.getByRole('dialog', { name: 'Number of fins', exact: true });
  for (const close of ['button', 'escape', 'backdrop']) {
    await opener.click();
    await expect(sheet).toBeVisible();
    await expect(sheet).toBeInViewport();
    const closeButton = sheet.getByRole('button', { name: 'Close evidence panel' });
    await expect(closeButton).toBeFocused();
    await expect(sheet).toContainText('p. 9, §3.2');
    await expectDriveLink(sheet.getByRole('link', { name: /Open in Drive/ }));
    // Tab backwards from the first control wraps to the last; forwards wraps back.
    await closeButton.press('Shift+Tab');
    await expect(sheet.getByRole('link', { name: /Open in Drive/ })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeButton).toBeFocused();
    if (close === 'button') await closeButton.click();
    else if (close === 'escape') await page.keyboard.press('Escape');
    else await page.locator('.sheet-overlay').click({ position: { x: 8, y: 8 } });
    await expect(sheet).toHaveCount(0);
    await expectArrival(opener);
  }
});

test('mobile search arrival opens history and closes back to its card, including same-page reuse', async ({ page }) => {
  await page.goto('/');
  for (let arrival = 0; arrival < 2; arrival++) {
    await searchFor(page, 'g10');
    await page.getByTestId('input-search').press('Enter');
    await expect(page).toHaveURL(/\/c\/fins$/);
    await expect(page.getByTestId('search-palette')).toHaveCount(0);
    const sheet = page.getByRole('dialog', { name: 'Material', exact: true });
    await expect(sheet).toBeVisible();
    const close = sheet.getByRole('button', { name: 'Close parameter history' });
    await expect(close).toBeFocused();
    await expect(sheet).toContainText('Aluminum 6061-T6');
    await close.click();
    await expect(sheet).toHaveCount(0);
    await expectArrival(page.getByTestId('button-mobile-history-material'));
  }
});
