/* "Report a problem" as this app sets it up: what a report holds after real use, opened as its owner would. */
const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
const KIT = '../../vendor/fragment-kit-v0.12.1';
const base = process.env.FRAGMENT_KIT_BASE_URL || process.argv[2] || 'http://127.0.0.1:8000/', engine = process.env.BROWSER || 'chromium';
const PLANTED = ['plantedtrack', 'planted-file.wav', 'planted words to speak', 'sk-planted1234567890abcdef', 'someone@planted.example', 'compressed=', 'doc='];
const [TRACK, FILE, SPOKEN, KEY, EMAIL] = PLANTED;

(async () => {
  const { fakeReportsRelay } = await import(KIT + '/testing/fixtures/fake-reports-relay.mjs');
  const browser = await { chromium, firefox, webkit }[engine].launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' }), relay = await fakeReportsRelay(context);
    await context.route(/\/src\/core\/config\.js$/, async route => {
      const response = await route.fetch(), body = await response.text(), call = 'validateFeedbackConfig(input.feedback)';
      const problemReports = { ...relay.settings, deployments: [base] };
      await route.fulfill({ response, body: body.replace(call, `validateFeedbackConfig({ ...input.feedback, problemReports: ${JSON.stringify(problemReports)} })`) });
    });
    const page = await context.newPage(), status = text => page.waitForFunction(value => document.getElementById('status').textContent.startsWith(value), text, { timeout: 120000 });
    // A pattern needs no Python runtime.
    await page.goto(base + '?example=drum-pattern'); await status('Rendered');
    // An audio file and a scene with an error, both the person's own.
    await page.evaluate(() => document.getElementById('files-open').click());
    await page.setInputFiles('#file-upload', { name: FILE, mimeType: 'audio/wav', buffer: await page.evaluate(() => [...Wav.encode([new Float32Array(100)], 48000, 'pcm16')]).then(Buffer.from) });
    await page.waitForFunction(() => document.getElementById('file-count').textContent === '1'); await page.click('[data-close="files-dialog"]');
    await page.evaluate(src => editor.setValue(src, -1), `bpm 120\n# ${SPOKEN} ${KEY} ${EMAIL}\n${TRACK}: bd [sn`); await status('Check your scene');
    assert.equal(await page.locator('#error .fk-report-error').count(), 0, "the scene's own error is not offered as a defect");
    await page.waitForFunction(() => location.search.startsWith('?doc='));
    // A defect the app shows, which repeats the source and a key.
    await page.evaluate(([track, spoken, key]) => { AudioOnline.client.run = async () => { throw new Error(`Lost "${track}" and ${spoken} with api_key=${key}`); }; }, [TRACK, SPOKEN, KEY]);
    await page.click('#render'); await status('Rendering stopped');
    await page.locator('#error .fk-report-error').click();
    const dialog = page.getByRole('dialog', { name: 'Report a problem' }), shown = await dialog.locator('pre').textContent();
    assert.deepEqual(relay.requests, [], 'nothing is sent before Send');
    await dialog.getByRole('button', { name: 'Send report' }).click();
    await page.getByRole('dialog', { name: 'Report sent' }).waitFor();
    assert.equal(relay.reports.length, 1); const [{ text, headers }] = relay.reports, report = JSON.parse(text);
    assert.equal(text, shown); assert.equal(headers.authorization, undefined);
    for (const planted of PLANTED) assert.ok(!text.includes(planted), `${planted} is in the report`);
    const steps = report.steps.map(step => step.what);
    for (const step of ['opened a scene', 'rendered a scene', 'the scene had an error', 'failed']) assert.ok(steps.includes(step), step);
    assert.equal(report.errors.length, 1);
    console.log(`Problem reports passed in ${engine}.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exit(1); });
