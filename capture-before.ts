import { chromium } from '@playwright/test';
import fs from 'fs';

async function captureBefore() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }
  });
  const page = await context.newPage();
  
  // Wait for server to be ready
  let retries = 0;
  while (retries < 10) {
    try {
      await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
      break;
    } catch (e) {
      retries++;
      await new Promise(r => setTimeout(r, 1000));
    }
  }
  
  // Wait for page to fully load
  await page.waitForTimeout(1000);
  
  // Take screenshot
  await page.screenshot({
    path: 'C:/Users/gabri/AppData/Local/Temp/opencode/refactor-screenshots/connect-before.png',
    fullPage: true
  });
  
  console.log('Screenshot saved to connect-before.png');
  
  await browser.close();
}

captureBefore().catch(console.error);