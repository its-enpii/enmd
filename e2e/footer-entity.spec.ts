import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdirSync, statSync } from 'node:fs';

const localHosts = new Set(['127.0.0.1', 'localhost']);

async function verifyFooter(page: Page, screenshotPath: string) {
  await page.route('**/*', async (route) => {
    const requestUrl = new URL(route.request().url());

    if (!localHosts.has(requestUrl.hostname)) {
      await route.abort();
      return;
    }

    await route.continue();
  });

  await page.addInitScript(() => {
    window.localStorage.setItem('cookie_consent', 'true');
  });

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });

  expect(response?.status()).toBe(200);

  const loadedUrl = new URL(page.url());
  expect(loadedUrl.origin).toBe('http://127.0.0.1:4317');
  expect(loadedUrl.pathname).toBe('/');

  const footer = page.locator('footer');
  await expect(footer).toBeVisible();
  await expect(footer).toContainText('© 2026 ENMD');
  await expect(footer).toContainText('PT ENPII DIGITAL STUDIO');
  await expect(footer).toContainText('ENMD');
  await expect(page.locator('meta[name="author"]')).toHaveAttribute(
    'content',
    'PT ENPII DIGITAL STUDIO',
  );

  mkdirSync('/artifacts', { recursive: true });
  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
    animations: 'disabled',
  });
  expect(statSync(screenshotPath).size).toBeGreaterThan(0);
}

test('desktop footer shows legal entity attribution', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await verifyFooter(page, '/artifacts/desktop.png');
});

test('mobile footer shows legal entity attribution', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await verifyFooter(page, '/artifacts/mobile.png');
});
