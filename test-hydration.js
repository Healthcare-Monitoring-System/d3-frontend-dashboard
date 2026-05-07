const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));
  
  console.log('Navigating to http://127.0.0.1:3000/admin/dashboard ...');
  await page.goto('http://127.0.0.1:3000/admin/dashboard', { waitUntil: 'networkidle2' });
  
  await browser.close();
})();
