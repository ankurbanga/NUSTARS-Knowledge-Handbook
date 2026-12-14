import { test, expect, expectDriveLink } from './helpers';

test('Recovery preserves both disagreeing sources in value evidence and parameter history', async ({ page }, testInfo) => {
  const mobile = testInfo.project.name === 'mobile';
  await page.goto('/c/recovery');
  await page.getByTestId(`button-${mobile ? 'mobile-' : ''}cell-main-alt-2025-26`).click();
  const evidence = page.getByTestId('panel-evidence');
  await expect(evidence).toHaveAccessibleName('Main deploys at, 2025–26 evidence');
  const first = evidence.getByRole('region', { name: 'First source', exact: true });
  const second = evidence.getByRole('region', { name: 'Second source', exact: true });
  await expect(first).toContainText('The second deployment event occurs at 1,000 ft. AGL');
  await expect(second).toContainText('main parachute deployment at 600 ft');
  await expectDriveLink(first.getByRole('link', { name: /Open in Drive/ }));
  await expectDriveLink(second.getByRole('link', { name: /Open second source in Drive/ }));
  await evidence.getByRole('button', { name: 'Close evidence panel' }).click();
  await expect(evidence).toHaveCount(0);
  await page.getByTestId(`button-${mobile ? 'mobile-' : 'row-'}history-main-alt`).click();
  const history = page.getByTestId('panel-history');
  await expect(history).toHaveAccessibleName('Main deploys at history');
  await expect(history).toContainText('1,000 ft');
  await expect(history).toContainText('Second source · 600 ft');
  await expect(history).toContainText('Not set yet');
  await history.getByRole('button', { name: 'Close parameter history' }).click();
  await expect(history).toHaveCount(0);
});
