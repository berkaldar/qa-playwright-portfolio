import AxeBuilder from '@axe-core/playwright';
import type { Page, TestInfo } from '@playwright/test';
import { expect, test } from '../../src/fixtures';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function scan(page: Page, testInfo: TestInfo): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  // The full report (nodes, help links) goes into the HTML report for triage.
  await testInfo.attach('axe-violations', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  return results.violations.map((v) => `${v.id} (${v.impact ?? 'n/a'})`);
}

test.describe('Accessibility (axe-core, WCAG 2.1 AA)', () => {
  test('login page', async ({ page, loginPage }, testInfo) => {
    await loginPage.goto();
    expect(await scan(page, testInfo)).toEqual([]);
  });

  test('product list', async ({ page, loggedInInventory }, testInfo) => {
    await expect(loggedInInventory.items.first()).toBeVisible();
    expect(await scan(page, testInfo)).toEqual([]);
  });
});
