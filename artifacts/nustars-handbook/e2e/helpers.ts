import { expect, test as base, type Page, type Locator } from '@playwright/test';

// Catch otherwise silent runtime failures on every route exercised by the suite.
export const test = base.extend<{ runtimeErrors: void }>({
  runtimeErrors: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await use();
    expect(errors, 'uncaught browser errors').toEqual([]);
  }, { auto: true }],
});
export { expect };

export async function searchFor(page: Page, query: string) {
  await page.getByTestId('button-search').click();
  const input = page.getByTestId('input-search');
  await expect(input).toBeFocused();
  await input.fill(query);
  return page.getByTestId('search-palette');
}

export async function expectArrival(target: Locator) {
  await expect(target).toBeVisible();
  await expect(target).toBeFocused();
  await expect(target).toBeInViewport();
}

export async function expectDriveLink(link: Locator) {
  await expect(link).toHaveAttribute('href', /^https:\/\/drive\.google\.com\/file\/d\/[^/]+\/view/);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noreferrer/);
}
