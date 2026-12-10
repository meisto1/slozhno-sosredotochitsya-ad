const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function checkPage() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ colorScheme: 'dark' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));

    const response = await page.goto(process.argv[2]);
    assert.ok(response?.ok(), 'The homepage must load');
    assert.equal(await page.title(), 'Сложно сосредоточиться');
    assert.equal(await page.getByRole('heading', { level: 1 }).textContent(), 'no focus');

    for (const width of [375, 768, 1024]) {
      await page.setViewportSize({ width, height: 768 });
      const { visible, total } = await page.evaluate(() => ({
        visible: document.documentElement.clientWidth,
        total: document.documentElement.scrollWidth,
      }));
      assert.equal(total, visible, `Horizontal overflow at ${width}px`);
    }

    const light = page.getByRole('button', { name: 'День', exact: true });
    const dark = page.getByRole('button', { name: 'Неон', exact: true });
    const auto = page.getByRole('button', { name: 'Авто', exact: true });
    const scheme = () => page.locator('html').evaluate((root) => getComputedStyle(root).colorScheme);

    assert.equal(await auto.getAttribute('aria-pressed'), 'true');
    assert.equal(await scheme(), 'dark');
    await light.click();
    await page.reload();
    assert.equal(await light.getAttribute('aria-pressed'), 'true');
    assert.equal(await scheme(), 'light');

    await dark.click();
    assert.equal(await dark.getAttribute('aria-pressed'), 'true');
    assert.equal(await scheme(), 'dark');

    await auto.click();
    await page.emulateMedia({ colorScheme: 'light' });
    assert.equal(await auto.getAttribute('aria-pressed'), 'true');
    assert.equal(await scheme(), 'light');

    const images = await page.locator('.gallery img').all();
    assert.equal(images.length, 5);
    for (const image of images) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate((img) => img.decode());
    }

    assert.deepEqual(errors, [], 'The page must run without JavaScript errors');
    console.log('Layout, gallery and theme switching passed.');
  } finally {
    await browser.close();
  }
}

checkPage().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
