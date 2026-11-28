const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const root = path.resolve(__dirname, '..');
const pro = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'))).display_name.endsWith('-PRO');
const prefix = pro ? 'cpp' : 'qc';
const button = `#${prefix}-avatar-btn`, picker = `#${prefix}-picker`, item = `.${prefix}-item`;
let browser;
test.before(async () => {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] });
});
test.after(async () => { await browser?.close(); });
async function fixture(t, touch = true) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: touch, isMobile: touch });
    t.after(() => context.close());
    const page = await context.newPage(); page.setDefaultTimeout(4000);
    await page.route('https://silly.test/**', route => route.fulfill({ contentType: 'text/html', body:
        '<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#222;color:white}#send_form{position:fixed;bottom:20px;left:24px;display:flex}</style><div id="outside">outside</div><div id="send_form"><div id="leftSendForm"></div></div>' }));
    await page.goto('https://silly.test/');
    await page.addStyleTag({ path: path.join(root, 'style.css') });
    await page.addScriptTag({ path: process.env.JQUERY_PATH || require.resolve('jquery/dist/jquery.min.js') });
    await page.evaluate(() => {
        window.selected = [];
        const ctx = {
            characters: Array.from({ length: 60 }, (_, i) => ({ name: `캐릭터 ${i}`, avatar: `${i}.png` })),
            characterId: 0, extensionSettings: {}, saveSettingsDebounced() {},
            getThumbnailUrl() { return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; },
            async selectCharacterById(id) { selected.push(id); ctx.characterId = id; },
        };
        window.SillyTavern = { getContext: () => ctx };
    });
    await page.addScriptTag({ path: process.env.CHARPOP_SOURCE || path.join(root, 'index.js') });
    await page.locator(button).waitFor();
    assert.equal(await page.evaluate(() => 'ontouchstart' in window), touch);
    return page;
}
async function selected(page, expected) {
    await page.waitForTimeout(360); // Allow any browser-generated compatibility click to arrive.
    assert.deepEqual(await page.evaluate(() => window.selected), expected);
}
async function startTouch(page, locator) {
    const r = await locator.boundingBox();
    const point = { x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 };
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    return { cdp, point };
}
for (const touch of [true, false]) test(`mouse opens and selects once with touch capability ${touch}`, async t => {
    const page = await fixture(t, touch);
    await page.locator(button).click(); await page.locator(picker).waitFor({ state: 'visible' });
    await page.locator(item).nth(1).click(); await selected(page, [1]);
    await page.locator(picker).waitFor({ state: 'hidden' });
});
test('finger tap opens once and selects once without a compatibility click', async t => {
    const page = await fixture(t);
    await page.locator(button).tap(); await page.waitForTimeout(360);
    await page.locator(picker).waitFor({ state: 'visible' });
    await page.locator(item).nth(1).tap(); await selected(page, [1]);
});
test('touch and mouse can alternate immediately in the same session', async t => {
    const page = await fixture(t);
    await page.locator(button).tap(); await page.locator(item).nth(1).click();
    await page.locator(button).click(); await page.locator(item).nth(2).tap();
    await page.locator(button).click(); await page.locator('#outside').click();
    await page.locator(picker).waitFor({ state: 'hidden' }); await selected(page, [1, 2]);
});
test('scroll gesture does not select a character', async t => {
    const page = await fixture(t); await page.locator(button).tap();
    const { cdp, point } = await startTouch(page, page.locator(item).nth(8));
    for (const distance of [20, 40, 60]) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...point, y: point.y - distance }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await selected(page, []); await page.locator(picker).waitFor({ state: 'visible' });
});
test('cancelled touch leaves no delayed activation and mouse still works', async t => {
    const page = await fixture(t); await page.locator(button).tap();
    const { cdp } = await startTouch(page, page.locator(item).nth(1));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await page.waitForTimeout(600);
    if (pro) assert.equal(await page.locator('#cpp-ctx').isVisible(), false);
    await page.locator(item).nth(2).click(); await selected(page, [2]);
});
if (pro) {
    test('long press opens context menu without selecting on release', async t => {
        const page = await fixture(t); await page.locator(button).tap();
        const { cdp } = await startTouch(page, page.locator(item).nth(1));
        await page.waitForTimeout(600);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await selected(page, []); await page.locator('#cpp-ctx').waitFor({ state: 'visible' });
        await page.locator('#cpp-ctx-fav').click();
        assert.deepEqual(await page.evaluate(() => SillyTavern.getContext().extensionSettings['char-pop-pro'].favorites), ['1.png']);
    });
    test('mouse right-click and search work on a touch-capable device', async t => {
        const page = await fixture(t); await page.locator(button).click();
        await page.locator(item).nth(1).click({ button: 'right' });
        await page.locator('#cpp-ctx').waitFor({ state: 'visible' });
        await page.locator('#cpp-ctx-fav').click();
        await page.locator('#cpp-search').fill('캐릭터 25');
        await page.waitForFunction(() => document.querySelectorAll('.cpp-item').length === 1);
        await page.locator(item).click(); await selected(page, [25]);
    });
}
