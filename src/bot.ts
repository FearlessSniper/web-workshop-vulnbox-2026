import { chromium } from 'playwright';
import { config, type Challenge } from './config.js';

export async function visitPost(challenge: Challenge, id: string): Promise<string> {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext();
    await context.addCookies([{
      name: 'ctf_flag',
      value: config.flags[challenge],
      url: config.baseUrl,
      httpOnly: false,
      sameSite: 'Lax',
    }]);
    const page = await context.newPage();
    await page.goto(`${config.baseUrl}/posts/${challenge}/${id}`, {
      waitUntil: 'networkidle',
      timeout: config.botTimeoutMs,
    });
    return await page.evaluate(() => String((window as Window & { __ctfResult?: unknown }).__ctfResult ?? ''));
  } finally {
    await browser.close();
  }
}
