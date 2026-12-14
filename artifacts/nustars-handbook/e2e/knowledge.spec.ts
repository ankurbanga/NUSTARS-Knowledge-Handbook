import { test, expect, searchFor, expectArrival } from './helpers';

test('Fins media retains approved photos and adds only the selected technical drawings', async ({ page }) => {
  await page.goto('/c/fins#media');
  const media = page.locator('#media');
  await expect(media.getByRole('heading', { name: 'Design and testing media' })).toBeVisible();
  await expect(media.locator('ol > li')).toHaveCount(4);
  await expect(media).toContainText('Manufactured Fin Assembly');
  await expect(media).toContainText('Fin deflection testing setup and load application configuration.');
  await expect(media).toContainText('(a) Fin Assembly Deflection Testing Setup');
  await expect(media).toContainText('(b) Fin Assembly Deflection Testing with 151.5 lbf Applied');
  for (const [id, pageNumber, figure] of [['fins-manufactured-assembly', '11', '5'], ['fins-deflection-testing', '47', '36']]) {
    const record = media.locator(`#${id}`);
    await expect(record.getByText('Photo', { exact: true })).toBeVisible();
    await expect(record).toContainText('2025–26');
    await expect(record).toContainText(`p. ${pageNumber}, Fig. ${figure}`);
    const link = record.getByRole('link', { name: /Open photo figure in Drive/ });
    // Intentional: page fragments are removed; the location is shown as text instead.
    await expect(link).toHaveAttribute('href', 'https://drive.google.com/file/d/1sFk3BSk6VUaPtvWIoG2EZyEnwLzgBevZ/view');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAccessibleName(new RegExp(`figure ${figure}\\b`));
    await expect(record).toContainText(`Figure ${figure}`);
  }
  for (const [id, caption, printed, pdf] of [
    ['sl25-fin-clamp-subassembly', 'Figure 3.17: Fin Clamp Subassembly Drawing', '19', '31'],
    ['sl25-fin-system-assembly', 'Figure 3.18: Fin System Assembly', '20', '32'],
  ]) {
    const record = media.locator(`#${id}`);
    await expect(record.getByRole('heading', { name: caption, exact: true })).toBeVisible();
    await expect(record).toContainText('2024–25');
    await expect(record).toContainText('CAD / technical drawing');
    await expect(record).toContainText('Northwestern University - 2025 - CDR Report.pdf');
    await expect(record).toContainText(`Printed p. ${printed}`);
    await expect(record).toContainText(`PDF page ${pdf}`);
    await expect(record).toContainText('not assembly photographs');
    await expect(record).toContainText('not current design guidance');
    const link = record.getByRole('link', { name: /Open technical drawing in Drive/ });
    await expect(link).toHaveAttribute('href', 'https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(record.getByRole('link', { name: /Open photo/ })).toHaveCount(0);
    await expect(record.getByRole('button', { name: 'Copy caption', exact: true })).toBeVisible();
  }
  await expect(media).not.toContainText('Fin Geometry');
  await expect(media).not.toContainText('Design Alternatives:');
  await expect(media).not.toContainText('Fin Deflection Testing');
  await expect(media.locator('img, video, iframe')).toHaveCount(0);
  await page.goto('/c/recovery');
  await expect(page.locator('#media')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link', { name: /Media/ })).toHaveCount(0);
});

test('component page leads with design choices and opens their season evidence', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'mobile';
  await page.goto('/c/fins');
  const choices = page.locator('#choices');
  await expect(choices.getByRole('heading', { name: 'Material', exact: true })).toBeVisible();
  const order = await page.locator('main > section.content-section').evaluateAll((els) => els.map((e) => e.id));
  expect(order.indexOf('choices')).toBeLessThan(order.indexOf('tests'));
  expect(order.indexOf('tests')).toBeLessThan(order.indexOf('values'));
  await page.getByTestId('button-choice-material-2025-26').click();
  const evidence = page.getByTestId('panel-evidence');
  await expect(evidence).toHaveCount(1);
  await expect(evidence).toContainText('Aluminum 6061-T6');
  await evidence.getByRole('button', { name: 'Close evidence panel' }).click();
  await expect(evidence).toHaveCount(0);
  if (!mobile) await expect(page.getByTestId('button-choice-material-2025-26')).toBeFocused();
  await page.getByTestId('button-choice-history-shape').click();
  await expect(page.getByTestId('panel-history')).toHaveAccessibleName('Planform history');
});

test('tests catalog filters by season and kind, shows an empty state and resets', async ({ page }) => {
  await page.goto('/c/fins');
  const tests = page.locator('#tests');
  await expect(page.getByTestId('text-test-count')).toContainText('9 of 9');
  await page.getByTestId('filter-season-2025-26').click();
  await expect(page.getByTestId('text-test-count')).toContainText('4 of 9');
  await expect(tests.locator('#test-0')).toHaveCount(0);
  await page.getByTestId('filter-kind-assembly').click();
  await expect(page.getByTestId('empty-tests')).toBeVisible();
  await page.getByTestId('button-reset-test-filters').click();
  await expect(page.getByTestId('text-test-count')).toContainText('9 of 9');
  await page.getByTestId('filter-kind-analysis').click();
  await expect(tests.locator('.test-entry')).toHaveCount(4);
  await expect(tests).toContainText('Flutter check, G10 against aluminum');
});

test('search arrival reaches a test hidden by the catalog filter', async ({ page }) => {
  await page.goto('/c/recovery');
  await page.getByTestId('filter-season-2025-26').click();
  await expect(page.locator('#test-0')).toHaveCount(0);
  const palette = await searchFor(page, 'parachute failed');
  await palette.getByRole('option').filter({ hasText: 'Recovery: Flight test 4' }).click();
  await expectArrival(page.locator('#test-0'));
});

test('documentation gaps are collapsed but reachable by direct link and search', async ({ page }) => {
  await page.goto('/c/fins');
  await expect(page.locator('#questions')).not.toContainText('Decision Log section');
  await expect(page.locator('#open-4')).toBeHidden();
  await page.goto('/');
  await page.goto('/c/fins#open-4');
  await expectArrival(page.locator('#open-4'));
  await page.goto('/c/fins');
  const palette = await searchFor(page, 'decision log');
  await palette.getByRole('option').filter({ hasText: /Decision Log/ }).first().click();
  await expectArrival(page.locator('#open-4'));
});

test('component index summarises design choices and tests', async ({ page }) => {
  await page.goto('/components');
  await expect(page.getByTestId('link-component-fins')).toContainText('3 design choices');
  await expect(page.getByTestId('link-component-fins')).toContainText('9 tests and analysis');
});

for (const example of [
  { query: 'normal force', title: 'Fin Normal Force', anchor: 'test-7', result: 'Predicted load', location: 'p. 236', evidence: '122.05' },
  { query: 'thrust plate FEA', title: 'Thrust Plate FEA', anchor: 'test-8', result: 'Simulation', location: 'p. 239', evidence: '781.5 lbf' },
]) {
  test(`approved ${example.title} is reachable from filtered search, season and reload`, async ({ page }) => {
    await page.goto('/c/fins');
    await page.getByTestId('filter-season-2025-26').click();
    await page.getByTestId('filter-kind-ground-test').click();
    const palette = await searchFor(page, example.query);
    await palette.getByRole('option').filter({ hasText: `Fins: ${example.title}` }).click();
    const record = page.locator(`#${example.anchor}`);
    await expectArrival(record);
    await expect(record).toContainText(example.result);
    await expect(record).toContainText(example.evidence);
    await expect(record).toContainText('Evidence limits');
    await expect(record).toContainText(example.location);
    await expect(record.locator('.source-line a')).toHaveAttribute('href', 'https://drive.google.com/file/d/1Is3TGEChjLwQFNEfohbS2fqxJENFjd38/view');
    await expect(record.locator('.source-line a')).toHaveAttribute('target', '_blank');
    await page.goto('/s/2024-25');
    await page.locator('#tests').locator(`a[href="/c/fins#${example.anchor}"]`).click();
    await expectArrival(record);
    await page.reload();
    await expectArrival(record);
    await page.goto('/');
    const crossPage = await searchFor(page, example.query);
    await crossPage.getByRole('option').filter({ hasText: `Fins: ${example.title}` }).click();
    await expectArrival(record);
  });
}

test('component reading stays within the viewport at 390 and 1440 px', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const component of ['fins', 'recovery']) {
      await page.goto(`/c/${component}`);
      await expect(page.locator('#choices')).toBeVisible();
      await expect(page.getByTestId('button-toggle-gaps')).toBeVisible();
      await page.getByTestId('button-toggle-gaps').click();
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
      }));
      expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
      expect(dimensions.body).toBeLessThanOrEqual(dimensions.viewport);
    }
  }
});
