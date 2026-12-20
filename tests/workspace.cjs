const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.TEST_URL || 'http://localhost:8765');
    await page.click('#welcomeStart');
    assert(await page.isHidden('#lockedWorkspace'));
    await page.fill('#decisionInput', 'Where should we live?');
    await page.click('[data-mode-choice=custom]');
    await page.fill('#customNegative', 'New York');
    await page.fill('#customPositive', 'Dublin');
    for (const [name, score] of [['Friends nearby', -4], ['Walk to work', 4], ['Rent', 0]]) {
      await page.fill('#newPointText', name);
      await page.click('#scale button[value="' + score + '"]');
      await page.click('#addPointForm button[type=submit]');
      assert(await page.locator('#newPointText:focus').count());
      assert.equal(await page.inputValue('#newPointScore'), '');
    }
    assert.equal(await page.innerText('#resultLabel'), 'Tie');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('[data-key=yay]');
    assert.equal(await page.locator('.point-item:visible').count(), 1);
    await page.click('.point-item:visible .delete-button');
    assert.equal(await page.innerText('#totalScore'), '-4');
    await page.click('#undoBar button');
    assert.equal(await page.innerText('#totalScore'), '0');
    await page.selectOption('#neutralList select', '2');
    assert.equal(await page.locator('#yayList li').count(), 2);
    await page.reload();
    assert.equal(await page.innerText('#totalScore'), '+2');
    for (const language of ['en', 'es', 'ga', 'jje', 'ko']) {
      await page.selectOption('#languagePicker', language);
      for (const width of [320, 390, 768, 940, 1200]) {
        await page.setViewportSize({ width, height: 850 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), language + ' ' + width);
      }
    }
    assert.deepEqual(errors, []);
    console.log('PASS: custom scoring, focus, tie, filters, undo, reclassification, persistence and translated layouts.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
