// Run against a static server with Playwright available in NODE_PATH.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { strings, legal, updates, fontNotice } = require('../app/translations/jje.json');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ acceptDownloads: true });
    const base = process.env.TEST_URL || 'http://localhost:8765';
    const errors = [];
    const fontRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      if (request.resourceType() === 'font') fontRequests.push(request.url());
    });

    for (const path of ['/', '/ko/', '/ga/']) {
      await page.goto(base + path);
      if (!await page.locator('#welcomeDialog').isVisible()) {
        await page.locator('#howItWorksButton').click();
      }
      await page.locator('#welcomeLanguage').click();
      assert(await page.locator('[data-welcome-language="jje"]').isVisible());
      assert.equal(await page.locator('[data-jeju-font-notice]:visible').count(), 0);
      await page.evaluate(() => document.fonts.ready);
    }
    assert.deepEqual(fontRequests, []);

    await page.locator('[data-welcome-language="jje"]').click();
    await page.waitForURL('**/jje/');
    assert.equal(await page.locator('html').getAttribute('lang'), 'jje');
    assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
    assert.equal(await page.locator('#welcomeTitle').textContent(), strings.welcomeTitle);
    for (const [lang, message] of Object.entries(fontNotice)) {
      const line = page.locator(`#welcomeDialog [data-jeju-font-notice] [lang="${lang}"]`);
      assert(await line.isVisible());
      assert.equal(await line.textContent(), message);
    }
    assert.equal(await page.evaluate(() => localStorage.getItem('goose-choose-language')), 'jje');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(fontRequests.length, 1);
    assert.match(fontRequests[0], /\/app\/assets\/fonts\/NanumBarunGothic-YetHangul\.woff2$/);

    const devtools = await page.context().newCDPSession(page);
    await devtools.send('DOM.enable');
    await devtools.send('CSS.enable');
    const { root } = await devtools.send('DOM.getDocument');
    const { nodeId } = await devtools.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#welcomeTitle' });
    const { fonts } = await devtools.send('CSS.getPlatformFontsForNode', { nodeId });
    const nonSpaces = [...strings.welcomeTitle.replaceAll(' ', '')].length;
    assert.equal(fonts.length, 1);
    assert.equal(fonts[0].postScriptName, 'NanumBarunGothicOTF-YetHangul');
    // The initial three jamo form one glyph. Nanum also supplies the space.
    assert.equal(fonts[0].glyphCount, nonSpaces - 2 + 1);
    await devtools.detach();

    await page.locator('#welcomeStart').click();
    await page.reload();
    assert.equal(await page.locator('#languagePicker').inputValue(), 'jje');
    const headerNotice = page.locator('.language-setting [data-jeju-font-notice]');
    assert(await headerNotice.isVisible());
    const pickerBox = await page.locator('#languagePicker').boundingBox();
    const noticeBox = await headerNotice.boundingBox();
    assert(noticeBox.y > pickerBox.y + pickerBox.height);
    await page.setViewportSize({ width: 320, height: 800 });
    const mobileNotice = await headerNotice.boundingBox();
    assert(mobileNotice.x >= 0 && mobileNotice.x + mobileNotice.width <= 320);
    await headerNotice.getByRole('button', { name: strings.close }).click();
    await page.setViewportSize({ width: 1280, height: 800 });
    assert.equal(await page.locator('[data-jeju-font-notice]:visible').count(), 0);
    assert.equal(await page.locator(':focus').getAttribute('id'), 'languagePicker');
    await page.reload();
    assert(!await headerNotice.isVisible());
    const decision = '가'.repeat(47) + 'ᄒᆞᆫ저 옵서예';
    await page.locator('#decisionInput').fill(decision);
    await page.locator('#newPointText').fill('ᄆᆞᆯ');
    await page.locator('#addPointForm button[type=submit]').click();
    assert.equal(await page.locator('#newPointScore').evaluate(el => el.validationMessage), strings.chooseScoreValidation);
    await page.locator('#newPointScore').selectOption('3');
    await page.locator('#addPointForm button[type=submit]').click();
    assert.equal(await page.locator('#totalScore').innerText(), '+3');

    const downloadEvent = page.waitForEvent('download');
    await page.locator('#files summary').click();
    await page.locator('#exportMarkdown').click();
    const download = await downloadEvent;
    assert.match(download.suggestedFilename(), /ᄒᆞᆫ-v[\d.]+\.md$/);
    const file = await download.path();
    const exported = await readFile(file, 'utf8');
    assert(exported.includes(decision));
    assert(exported.includes('- ᄆᆞᆯ (+3)'));
    assert(exported.includes(strings.emptyExport));

    await page.locator('#languagePicker').selectOption('en');
    await page.waitForURL(base + '/');
    assert.equal(await page.locator('[data-jeju-font-notice]:visible').count(), 0);
    assert.equal(await page.locator('#decisionInput').inputValue(), decision);
    await page.goBack();
    await page.waitForURL('**/jje/');
    assert.equal(await page.locator('html').getAttribute('lang'), 'jje');
    await page.goForward();
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#markdownFileInput').setInputFiles(file);
    await page.waitForURL('**/jje/');
    assert.equal(await page.locator('#decisionInput').inputValue(), decision);
    assert.equal(await page.locator('.point-text').inputValue(), 'ᄆᆞᆯ');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#themePicker').selectOption('dark');
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
    await page.locator('#updateLogButton').click();
    assert.equal(await page.locator('#updateLogContent li').count(), Object.values(updates).flat().length);
    await page.locator('#closeUpdateLog').click();

    for (const [key, sections] of Object.entries(legal)) {
      await page.locator(`.site-footer a[href="#${key}"]`).click();
      assert.equal(await page.locator(`#${key}Content .legal-section`).count(), sections.length);
      assert.equal(await page.locator(`#${key}Content p`).first().textContent(), sections[0].paragraphs[0]);
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.goto(base + '/jje/#random');
    await page.locator('#slotTab').click();
    await page.locator('#blackjackTab').click();
    assert(await page.locator('#blackjackTool').isVisible());
    assert.deepEqual(errors, []);
    console.log('PASS: Jeju font loading and shaping, onboarding, history, score validation, Unicode Markdown round-trip, dark mode, legal pages, update log and random tools.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
