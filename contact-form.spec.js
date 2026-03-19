const { test, expect } = require('@playwright/test');
const path = require('path');

test('contact form validation and mailto target', async ({ page }) => {
  const fileUrl = 'file:///' + path.resolve('sjportfolio.html').replace(/\\/g, '/');
  await page.goto(fileUrl);

  await page.click('#contactForm button[type="submit"]');
  await expect(page.locator('#contactStatus')).toHaveText('Please fill all fields before sending.');

  await page.fill('#contactName', 'Test User');
  await page.fill('#contactEmail', 'invalid-email');
  await page.fill('#contactMessage', 'Hello from automated test');
  await page.click('#contactForm button[type="submit"]');
  await expect(page.locator('#contactStatus')).toHaveText('Please enter a valid email address.');

  await page.fill('#contactEmail', 'test@example.com');

  let mailtoValue = '';
  page.on('framenavigated', frame => {
    if (frame === page.mainFrame() && frame.url().startsWith('mailto:')) {
      mailtoValue = frame.url();
    }
  });

  try {
    await page.click('#contactForm button[type="submit"]');
    await page.waitForTimeout(500);
  } catch (e) {
    // mailto navigation may abort in headless mode
  }

  await expect(page.locator('#contactStatus')).toHaveText('Opening your mail app...');

  const currentUrl = page.url();
  const resolvedMailto = mailtoValue || (currentUrl.startsWith('mailto:') ? currentUrl : '');
  expect(resolvedMailto.includes('mailto:sanguforwork123@gmail.com')).toBeTruthy();
});
