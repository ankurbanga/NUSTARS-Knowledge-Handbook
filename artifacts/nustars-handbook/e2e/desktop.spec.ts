import { test, expect, searchFor, expectArrival, expectDriveLink } from './helpers';

test('cross-page and repeated same-page search opens and focuses the parameter history', async ({ page }) => {
  await page.goto('/');
  for (let arrival = 0; arrival < 2; arrival++) {
    await searchFor(page, 'g10');
    // Exercise cmdk's keyboard selection, not a call into the intent implementation.
    await page.getByTestId('input-search').press('Enter');
    await expect(page).toHaveURL(/\/c\/fins$/);
    await expect(page.getByTestId('search-palette')).toBeHidden();
    await expectArrival(page.getByTestId('button-row-history-material'));
    const history = page.getByTestId('panel-history');
    await expect(history.getByRole('heading', { name: 'Material', exact: true })).toBeVisible();
    await expect(history).toContainText('G10 fiberglass');
    await expect(history).toContainText('Aluminum 6061-T6');
    await history.getByRole('button', { name: 'Close parameter history' }).click();
  }
});

test('search reveals a parameter hidden by the changed-only filter', async ({ page }) => {
  await page.goto('/c/fins');
  const filter = page.getByRole('checkbox', { name: /Only rows that changed/ });
  await filter.check();
  await expect(page.getByTestId('button-row-history-count')).toHaveCount(0);
  await searchFor(page, 'number of fins');
  await page.getByRole('option').filter({ hasText: 'Fins: Number of fins' }).click();
  await expect(filter).not.toBeChecked();
  await expectArrival(page.getByTestId('button-row-history-count'));
  await expect(page.getByTestId('panel-history')).toHaveAccessibleName('Number of fins history');
});

test('value evidence, keyboard cell movement, gaps and history stay usable', async ({ page }) => {
  await page.goto('/c/fins');
  const cell = page.getByTestId('button-cell-count-2023-24');
  await cell.click();
  const evidence = page.getByTestId('panel-evidence');
  await expect(evidence).toHaveAccessibleName('Number of fins, 2023–24 evidence');
  await expect(evidence).toContainText('The design consists of four G10 Fiberglass trapezoidal fins');
  await expect(evidence).toContainText('p. 9, §3.2');
  await expectDriveLink(evidence.getByRole('link', { name: /Open in Drive/ }));
  await cell.press('ArrowRight');
  const next = page.getByTestId('button-cell-count-2024-25');
  await expectArrival(next);
  await expect(evidence).toHaveAccessibleName('Number of fins, 2024–25 evidence');
  await expect(evidence).toContainText('Each of the 4 fins will be made of G10 Wildman fiberglass.');
  await next.press('End');
  const gap = page.getByTestId('button-cell-count-2026-27');
  await expectArrival(gap);
  await expect(evidence).toContainText('Not set yet');
  await expect(evidence.getByRole('link', { name: /Open in Drive/ })).toHaveCount(0);
  await gap.press('Escape');
  await expect(evidence).toHaveCount(0);
  await expectArrival(gap);

  const opener = page.getByTestId('button-row-history-material');
  await opener.click();
  const history = page.getByTestId('panel-history');
  for (const season of ['2023–24', '2024–25', '2025–26', '2026–27']) {
    await expect(history).toContainText(season);
  }
  await expect(history).toContainText('five-times-higher shear modulus');
  await expect(history.getByRole('heading', { name: /Related tests/ })).toBeVisible();
  await history.getByRole('button', { name: 'Close parameter history' }).click();
  await expect(history).toHaveCount(0);
  await expect(opener).toBeFocused();
});
