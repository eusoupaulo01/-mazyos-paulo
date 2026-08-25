const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });
  const htmlPath = path.join(__dirname, 'carrossel.html');
  await page.goto('file://' + htmlPath);
  await page.waitForTimeout(400);

  const slides = await page.$$('.slide');
  for (let i = 0; i < slides.length; i++) {
    const n = String(i + 1).padStart(2, '0');
    const out = path.join(__dirname, 'instagram', `slide-${n}.png`);
    await slides[i].screenshot({ path: out });
    console.log('salvo:', out);
  }

  await browser.close();
})();
