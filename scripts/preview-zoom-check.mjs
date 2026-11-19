import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3015';
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.route('**/checkout.razorpay.com/**', route => route.fulfill({ status: 200, body: '' }));
  await page.goto(`${origin}/en/editor?template=kumkum&sample=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator('.preview-zoom-controls').first().waitFor();

  async function checkControls() {
    const preview = page.locator('.preview-zoom').first();
    const zoomIn = preview.getByRole('button', { name: 'Zoom in' });
    const zoomOut = preview.getByRole('button', { name: 'Zoom out' });
    const level = preview.locator('output');
    const article = preview.locator('article');
    const height = await article.evaluate(el => el.scrollHeight);
    await zoomIn.focus();
    await page.keyboard.press('Enter');
    await level.getByText('125%').waitFor();
    assert.equal(await article.evaluate(el => el.scrollHeight), height, 'zoom must not change A4 content measurement');
    for (let i = 0; i < 7; i++) await zoomIn.click();
    assert.equal(await level.innerText(), '300%');
    assert.ok(await zoomIn.isDisabled());
    await zoomOut.click();
    assert.equal(await level.innerText(), '275%');
    await preview.getByRole('button', { name: 'Reset' }).click();
    assert.equal(await level.innerText(), '100%');
    assert.ok(await zoomOut.isDisabled());
    return preview;
  }

  const preview = await checkControls();
  const viewport = preview.locator('.preview-zoom-viewport');
  await viewport.scrollIntoViewIfNeeded();
  const box = await viewport.boundingBox();
  const cdp = await context.newCDPSession(page);
  const point = (id, x, y) => ({ id, x, y, radiusX: 2, radiusY: 2, force: 1 });
  const centerX = box.x + box.width / 2;
  const centerY = Math.max(100, Math.min(600, box.y + 160));
  const pageScroll = await page.evaluate(() => scrollY);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(1, centerX, centerY + 100)] });
  for (let i = 1; i <= 5; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(1, centerX, centerY + 100 - i * 30)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(previous => scrollY > previous, pageScroll);
  await viewport.scrollIntoViewIfNeeded();
  const movedBox = await viewport.boundingBox();
  const pinchX = movedBox.x + movedBox.width / 2;
  const pinchY = Math.max(100, Math.min(600, movedBox.y + 160));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(1, pinchX - 30, pinchY), point(2, pinchX + 30, pinchY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(1, pinchX - 75, pinchY), point(2, pinchX + 75, pinchY)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(() => Number.parseInt(document.querySelector('.preview-zoom output')?.textContent ?? '0', 10) > 100);
  const panStart = await viewport.evaluate(el => el.scrollTop);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(1, pinchX, pinchY + 100)] });
  for (let i = 1; i <= 4; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(1, pinchX, pinchY + 100 - i * 20)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction(previous => document.querySelector('.preview-zoom-viewport').scrollTop > previous, panStart);
  await viewport.evaluate(el => { el.scrollTop = 0; });
  await viewport.focus();
  const before = await viewport.evaluate(el => el.scrollTop);
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(previous => document.querySelector('.preview-zoom-viewport').scrollTop > previous, before);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'mobile layout must not overflow');

  await page.goto(`${origin}/en/review`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.locator('.preview-zoom-controls').first().waitFor();
  await checkControls();
  await page.goto(`${origin}/en/templates?q=Kumkum`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.locator('main .grid-cards a').first().click();
  await page.getByRole('dialog').waitFor();
  await checkControls();
  const closeBox = await page.getByRole('button', { name: 'Close preview' }).boundingBox();
  const controlsBox = await page.locator('.preview-zoom-controls').first().boundingBox();
  assert.ok(controlsBox.y >= closeBox.y + closeBox.height || controlsBox.x + controlsBox.width <= closeBox.x, 'zoom controls must not overlap the dialog close button');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/zoom-gallery-mobile.png` });
  await context.close();

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await desktop.goto(`${origin}/en/editor?template=kumkum&sample=1`, { waitUntil: 'networkidle', timeout: 90000 });
  const desktopPreview = desktop.locator('.preview-zoom').first();
  await desktopPreview.getByRole('button', { name: 'Zoom in' }).click();
  const desktopViewport = desktopPreview.locator('.preview-zoom-viewport');
  await desktopViewport.scrollIntoViewIfNeeded();
  const desktopBox = await desktopViewport.boundingBox();
  await desktopViewport.evaluate(el => { el.scrollTop = 0; });
  await desktop.mouse.move(desktopBox.x + desktopBox.width / 2, desktopBox.y + 200);
  await desktop.mouse.down();
  await desktop.mouse.move(desktopBox.x + desktopBox.width / 2, desktopBox.y + 100, { steps: 5 });
  await desktop.mouse.up();
  assert.ok(await desktopViewport.evaluate(el => el.scrollTop) > 0, 'mouse dragging pans the preview');
  if (process.env.UI_SCREENSHOTS_DIR) await desktop.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/zoom-editor-desktop.png` });
  await desktop.close();

  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(`${origin}/en/editor?template=kumkum&sample=1`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  assert.equal(await noJs.locator('.preview-zoom-controls').count(), 0, 'inactive zoom controls are hidden without JavaScript');
  assert.ok(await noJs.locator('.preview-zoom article').first().isVisible(), 'preview remains visible without JavaScript');
  await noJs.close();
  console.log('Preview zoom: controls, pinch, keyboard pan, bounds, article measurement and three preview locations passed.');
} finally {
  await browser.close();
}
