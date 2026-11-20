import { test, expect } from '@playwright/test';

async function ready(page: import('@playwright/test').Page) {
  await page.goto('/');
  await expect(page.getByText('Model terverifikasi', { exact: true })).toBeVisible({ timeout: 30000 });
}

async function expectSixResults(page: import('@playwright/test').Page, pending: Promise<import('@playwright/test').Response>) {
  const response = await pending;
  expect(response.ok()).toBe(true);
  const body = await response.json();
  expect(body.models).toHaveLength(6);
  await expect(page.locator('.predicted-digit')).toHaveText(body.models.map((model: { prediction: number }) => String(model.prediction)));
  await expect(page.getByRole('alert')).toHaveCount(0);
}

test('both training origins, noise, and clear stay synchronized', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await ready(page);
  await page.getByRole('button', { name: /Contoh MNIST/ }).click();
  await expect(page.locator('.predicted-digit')).toHaveText(['7', '7', '7', '7', '7', '7']);
  await expect(page.locator('.preview-images img')).toHaveCount(2);
  const clean = await page.locator('.preview-images img').first().getAttribute('src');
  const response = page.waitForResponse(r => r.url().endsWith('/api/predict') && r.request().postDataJSON().level === .3);
  await page.getByRole('slider').fill('0.3');
  await expectSixResults(page, response);
  expect(await page.locator('.preview-images img').last().getAttribute('src')).not.toBe(clean);
  await expect(page.getByRole('combobox', { name: 'Asal pelatihan' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Prediksi PyTorch' })).toHaveCount(3);
  await expect(page.getByRole('group', { name: 'Prediksi TensorFlow' })).toHaveCount(3);
  await expect(page.locator('.model-card[aria-busy="true"]')).toHaveCount(0);
  const blur = page.waitForResponse(r => r.url().endsWith('/api/predict') && r.request().postDataJSON().corruption === 'gaussian_blur' && r.request().postDataJSON().level === 1.5);
  await page.getByRole('button', { name: 'Blur', exact: true }).click();
  await page.getByRole('slider').fill('1.5');
  await expectSixResults(page, blur);
  const salt = page.waitForResponse(r => r.url().endsWith('/api/predict') && r.request().postDataJSON().corruption === 'salt_pepper' && r.request().postDataJSON().level === .2);
  await page.getByRole('button', { name: 'Salt & pepper', exact: true }).click();
  await page.getByRole('slider').fill('0.2');
  await expectSixResults(page, salt);
  await page.getByRole('button', { name: /Hapus/ }).click();
  await expect(page.locator('.predicted-digit')).toHaveText(['—', '—', '—', '—', '—', '—']);
  await expect(page.locator('.preview-images img')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('canvas drawing reaches all models', async ({ page }) => {
  await ready(page);
  const box = (await page.locator('canvas').boundingBox())!;
  await page.mouse.move(box.x + box.width * .25, box.y + box.height * .25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .75, box.y + box.height * .25, { steps: 15 });
  await page.mouse.move(box.x + box.width * .4, box.y + box.height * .8, { steps: 20 });
  await page.mouse.up();
  await expect(page.locator('.predicted-digit')).toHaveText(['7', '7', '7', '7', '7', '7']);
});

for (const viewport of [{ width: 1440, height: 1100 }, { width: 1024, height: 900 }, { width: 768, height: 1024 }, { width: 375, height: 812 }, { width: 812, height: 375 }]) {
  test(`layout at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('button', { name: /Contoh MNIST/ }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.predicted-digit')).toHaveText(['7', '7', '7', '7', '7', '7']);
    if (viewport.width === 1440 || viewport.width === 375) await page.screenshot({ path: `artifacts/cnn-lab-${viewport.width}.png`, fullPage: true });
  });
}
