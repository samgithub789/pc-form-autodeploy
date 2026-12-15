import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const specJson = process.argv[2];
const spec = JSON.parse(specJson);

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage();

  const portalPath = path.resolve(__dirname, '../mock_pc_ui/policycenter.html');
  const encodedRule = encodeURIComponent(JSON.stringify(spec));
  const fileUrl = `file:///${portalPath.replace(/\\/g, '/')}?deployedRule=${encodedRule}`;

  await page.goto(fileUrl);

  // 1. Navigate to the exact tab specified in the monthly requirement
  if (spec.target_tab === 'Exclusions & Conditions') {
    await page.click('#tab-exclusions');
  } else {
    await page.click('#tab-additional');
  }

  // 2. Search & Add the required coverage trigger
  await page.fill('#coverageSearchInput', spec.coverage_trigger);
  await page.click('#addCoverageBtn');

  // 3. Assert that PolicyCenter inferred and attached the required form
  const formsText = await page.innerText('#formsTableBody');
  const isAttached = formsText.includes(spec.form_number) && formsText.includes(spec.edition_date);

  const safeForm = spec.form_number.replace(/\s+/g, '_');
  const screenshotName = `Form_${safeForm}_Playwright_Verified.png`;
  const screenshotPath = path.resolve(__dirname, '../artifacts', screenshotName);
  await page.screenshot({ path: screenshotPath });

  await browser.close();

  console.log(JSON.stringify({
    form_number: spec.form_number,
    target_tab: spec.target_tab,
    status: isAttached ? 'PLAYWRIGHT_PASS' : 'PLAYWRIGHT_FAIL',
    details: isAttached
      ? `Verified ${spec.form_number} (${spec.edition_date}) attached under ${spec.target_tab}`
      : `Form ${spec.form_number} missing from schedule`,
    screenshot_artifact: `artifacts/${screenshotName}`
  }));
})();
