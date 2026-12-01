/**
 * Pre-renders the production build: serves it locally, opens it in headless Chrome and
 * writes the rendered DOM back to index.html so that crawlers see real content.
 *
 * Usage: node prerender.js --build-path ./build/ghpages/
 * Set PUPPETEER_EXECUTABLE_PATH to use an existing Chrome instead of the bundled one.
 */
const puppeteer = require('puppeteer');
const express = require('express');
const minimist = require('minimist');
const { join } = require('path');
const { readFile, writeFile } = require('fs/promises');

const args = minimist(process.argv.slice(2));
if (!Object.prototype.hasOwnProperty.call(args, 'build-path')) {
  throw new Error('Required option --build-path');
}

const PORT = 4000;
const url = `http://localhost:${PORT}`;
const buildPath = join(process.cwd(), args['build-path']);
const indexPath = join(buildPath, 'index.html');

(async () => {
  const app = express();
  const index = (await readFile(indexPath)).toString();
  app.get('*.*', express.static(buildPath));
  app.get('*', (req, res) => res.send(index));
  const server = app.listen(PORT);

  // Chrome's sandbox needs privileges that CI containers and runners often lack.
  const browser = await puppeteer.launch({ args: process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : [] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto(url, { waitUntil: 'networkidle2' });
    // Give the app a moment to run its initial conversion.
    await new Promise(resolve => setTimeout(resolve, 3000));
    const result = await page.evaluate(() => document.documentElement.outerHTML);
    await writeFile(indexPath, result);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(err => {
  console.error(err);
  process.exit(1);
});
