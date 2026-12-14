import { test, expect, searchFor, expectArrival } from './helpers';

test('page search arrivals focus the title, including when already on that page', async ({ page }) => {
  await page.goto('/');
  for (let arrival = 0; arrival < 2; arrival++) {
    await searchFor(page, 'recovery');
    await page.getByTestId('input-search').press('Enter');
    await expect(page).toHaveURL(/\/c\/recovery$/);
    await expect(page.getByTestId('search-palette')).toHaveCount(0);
    await expectArrival(page.getByRole('heading', { level: 1, name: 'Recovery', exact: true }));
  }
});

// Fixed examples deliberately test the browser contract independently of search/seed code.
for (const example of [
  { query: 'why aluminum', title: 'Fins: Material, G10 fiberglass to Aluminum 6061-T6', route: 'fins', anchor: 'change-2-0', text: 'aluminum' },
  { query: 'parachute failed', title: 'Recovery: Flight test 4', route: 'recovery', anchor: 'test-0', text: 'Flight test 4' },
  { query: 'misalignment tolerance', title: /misalignment tolerance/, route: 'fins', anchor: 'open-0', text: 'misalignment tolerance' },
]) {
  test(`search arrival focuses ${example.anchor} on another page and the same page`, async ({ page }) => {
    await page.goto('/');
    for (let arrival = 0; arrival < 2; arrival++) {
      const palette = await searchFor(page, example.query);
      await palette.getByRole('option').filter({ hasText: example.title }).click();
      await expect(page).toHaveURL(new RegExp(`/c/${example.route}$`));
      await expect(palette).toHaveCount(0);
      const target = page.locator(`#${example.anchor}`);
      await expectArrival(target);
      await expect(target).toContainText(new RegExp(example.text, 'i'));
    }
  });
}

test('rocket search focuses a section, switches to a season containing it, and supports same-page arrivals', async ({ page }) => {
  await page.goto('/c/fins');
  await searchFor(page, 'nose cone length');
  await page.getByTestId('search-result-rocket:Nose cone').click();
  const nose = page.getByRole('button', { name: /^Nose cone,/ });
  await expectArrival(nose);
  await expect(nose).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('panel-rocket')).toContainText('21.15 in');

  await page.getByTestId('button-season-2023-24').click();
  await searchFor(page, 'booster length');
  await page.getByTestId('search-result-rocket:Booster').click();
  await expect(page).toHaveURL(/\/\?season=2025-26$/);
  const booster = page.getByRole('button', { name: /^Booster,/ });
  await expectArrival(booster);
  await expect(booster).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('panel-rocket')).toContainText('≈ 53 in');
  await expect(page.getByTestId('panel-rocket')).toContainText('not a manufacturing dimension');

  await searchFor(page, 'overall length');
  await page.getByTestId('search-result-rocket:overall').click();
  await expectArrival(page.getByRole('group', { name: '2025–26 overall dimensions' }));
});

test('season selector updates the URL and survives reload and a season-page round trip', async ({ page }) => {
  await page.goto('/?season=2023-24');
  for (const [season, length] of [['2023-24', '119 in'], ['2024-25', '104.75 in'], ['2025-26', '108 in']]) {
    await page.getByTestId(`button-season-${season}`).click();
    await expect(page).toHaveURL(new RegExp(`/\\?season=${season}$`));
    await expect(page.getByTestId(`button-season-${season}`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('group', { name: /overall dimensions/ })).toContainText(length);
  }
  await page.reload();
  await expect(page.getByTestId('button-season-2025-26')).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/s/2023-24');
  await expectArrival(page.getByRole('heading', { level: 1, name: '2023–24 season' }));
  await page.getByTestId('link-season-next').click();
  await expectArrival(page.getByRole('heading', { level: 1, name: '2024–25 season' }));
  await page.getByTestId('link-season-prev').click();
  await page.getByTestId('link-season-rocket').click();
  await expect(page).toHaveURL(/\/\?season=2023-24$/);
  await expect(page.getByTestId('button-season-2023-24')).toHaveAttribute('aria-pressed', 'true');
});

for (const example of [
  { season: '2025-26', section: 'changes', route: 'fins', anchor: 'change-2-0' },
  { season: '2023-24', section: 'tests', route: 'recovery', anchor: 'test-0' },
  { season: '2026-27', section: 'questions', route: 'fins', anchor: 'open-0' },
]) {
  test(`season evidence link and fresh direct URL arrive at ${example.anchor}`, async ({ page }) => {
    const href = `/c/${example.route}#${example.anchor}`;
    await page.goto(`/s/${example.season}`);
    await page.locator(`#${example.section}`).locator(`a[href="${href}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expectArrival(page.locator(`#${example.anchor}`));
    await page.reload();
    await expectArrival(page.locator(`#${example.anchor}`));
    await page.goto('/');
    await page.goto(href);
    await expectArrival(page.locator(`#${example.anchor}`));
  });
}
