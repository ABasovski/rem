const assert = require('node:assert/strict');
const { chromium } = require('@playwright/test');
const base = process.env.REM_TEST_URL || 'http://127.0.0.1:4173/';
const routes = ['index.html', 'properties.html', 'property.html?apartment=family-suite-limak', 'contact.html', 'about.html', 'management/index.html'];
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const width of [320, 390, 768, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      let homeHeader;
      for (const route of routes) {
        await page.goto(new URL(route, base).href);
        await page.locator('.language-toggle').waitFor();
        await page.evaluate(() => document.fonts.ready);
        const appearance = await page.evaluate(() => {
          const header = (document.querySelector('rem-site-header')?.shadowRoot || document).querySelector('.header');
          const style = getComputedStyle(header);
          return {
            header: [header.getBoundingClientRect().height, style.paddingLeft, style.paddingRight, getComputedStyle(header.querySelector('.brand')).fontSize],
            font: getComputedStyle(document.body).fontFamily,
            overflow: document.documentElement.scrollWidth > innerWidth + 1,
          };
        });
        if (!homeHeader) homeHeader = appearance.header;
        assert.deepEqual(appearance.header, homeHeader, route + ' header geometry differs from Home');
        assert.match(appearance.font, /Manrope/, route + ' font differs from Home');
        assert.equal(appearance.overflow, false, route + ' horizontal overflow at ' + width);
      }
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 700 } });
    for (const route of routes) {
      await page.goto(new URL(route, base).href);
      await page.locator('.language-toggle').waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(10, 400);
      await page.mouse.wheel(0, 160);
      await page.waitForTimeout(900);
      const top = await page.evaluate(() => scrollY);
      assert.ok(Math.abs(top - 160) <= 2, route + ' wheel distance: ' + top);
    }
    await page.goto(new URL('management/index.html#cleaning', base).href);
    await page.locator('#cleaning').waitFor();
    await page.waitForTimeout(900);
    const top = await page.locator('#cleaning').evaluate(el => el.getBoundingClientRect().top);
    assert.ok(top >= 64 && top < 130, 'service deep link obscured by header: ' + top);
    await page.close();
    console.log('PASS: homepage header geometry and Manrope on all pages at four widths; no overflow; identical 160px wheel travel across six pages; management deep links clear the sticky header.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
