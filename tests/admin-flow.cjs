const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const { chromium } = require('@playwright/test');
const { createClient } = require('@supabase/supabase-js');
const base = process.env.REM_TEST_URL || 'http://127.0.0.1:4180/';
const email = process.env.REM_ADMIN_EMAIL, password = process.env.REM_ADMIN_PASSWORD;
assert.ok(email && password, 'Set REM_ADMIN_EMAIL and REM_ADMIN_PASSWORD to test admin operations.');
const config = fs.readFileSync('rem/shared/supabase.js', 'utf8');
const key = config.match(/"(sb_publishable_[^"]+)"/)[1];
const url = 'https://exfrtmvdewxpznhnxxld.supabase.co';
const anon = createClient(url, key, { auth: { persistSession: false } });
const admin = createClient(url, key, { auth: { persistSession: false } });
const marker = 'rem-check-' + crypto.randomUUID();
const testEmail = marker + '@example.test';
let apartment;
(async () => {
  const browser = await chromium.launch();
  try {
    const anonymousInbox = await anon.from('website_enquiries').select('id');
    assert.ok(anonymousInbox.error, 'Public visitors can read the enquiries inbox');
    const forbidden = await anon.from('website_admins').insert({ user_id: crypto.randomUUID() });
    assert.ok(forbidden.error, 'Public visitors can grant admin access');
    const login = await admin.auth.signInWithPassword({ email, password });
    if (login.error) throw login.error;

    const publicContext = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await publicContext.newPage();
    page.setDefaultTimeout(20000);
    await page.goto(new URL('contact.html', base).href);
    await page.locator('#name').fill('Website verification');
    await page.locator('#email').fill(testEmail);
    await page.locator('#message').fill(marker + ' — contact form verification');
    await page.locator('form button[type="submit"]').click();
    await page.getByRole('status').filter({ hasText: 'успешно' }).waitFor();
    const received = await admin.from('website_enquiries').select('*').eq('email', testEmail).single();
    assert.ok(received.data?.id, received.error?.message);
    const duplicate = await anon.rpc('website_submit_enquiry', { p_submission_id: received.data.submission_id, p_name: received.data.name, p_email: testEmail, p_message: received.data.message });
    assert.equal(duplicate.error, null);
    const duplicateCount = await admin.from('website_enquiries').select('id').eq('email', testEmail);
    assert.equal(duplicateCount.data.length, 1, 'Submission retries create duplicates');

    const adminContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const dashboard = await adminContext.newPage();
    dashboard.setDefaultTimeout(20000);
    await dashboard.goto(new URL('admin.html', base).href);
    await dashboard.getByLabel('Email', { exact: true }).fill(email);
    await dashboard.getByLabel('Password', { exact: true }).fill(password);
    await dashboard.getByRole('button', { name: 'Sign in' }).click();
    await dashboard.getByRole('heading', { name: 'A conversation starts here.' }).waitFor();
    await dashboard.locator('.enquiry-row').filter({ hasText: testEmail }).click();
    await dashboard.getByLabel('Status', { exact: true }).selectOption('read');
    await dashboard.getByLabel('Private notes').fill('Verified inbox editing.');
    await dashboard.getByRole('button', { name: 'Save notes' }).click();
    await dashboard.getByText('Enquiry updated.').waitFor();
    await dashboard.getByRole('button', { name: 'Close enquiry' }).click();
    await dashboard.getByRole('button', { name: /^Apartments/ }).click();
    await dashboard.getByRole('button', { name: '+ Add apartment' }).click();
    await dashboard.getByLabel('Apartment name', { exact: true }).fill(marker);
    await dashboard.getByLabel('Area (m²)', { exact: true }).fill('75');
    await dashboard.getByLabel('Description', { exact: true }).fill('A temporary listing to verify apartment publishing end to end.');
    await dashboard.locator('input[type="file"]').setInputFiles('rem/public/homepage/assets/property-1.webp');
    await dashboard.getByRole('button', { name: 'Save draft' }).click();
    await dashboard.getByText('Draft saved.', { exact: false }).waitFor();
    const draft = await admin.from('website_apartments').select('*').eq('name', marker).single();
    apartment = draft.data;
    assert.ok(apartment?.id, draft.error?.message);
    const privateDraft = await anon.from('website_apartments').select('*').eq('id', apartment.id);
    assert.deepEqual(privateDraft.data, [], 'Public visitors can see unpublished apartments');
    const card = dashboard.locator('.admin-apt').filter({ hasText: marker });
    await card.getByRole('button', { name: 'Publish', exact: true }).click();
    await card.getByRole('button', { name: 'Unpublish', exact: true }).waitFor();
    await page.goto(new URL('properties.html', base).href);
    await page.getByRole('heading', { name: marker, exact: true }).waitFor();
    await page.locator('.property-card').filter({ hasText: marker }).click();
    await page.getByRole('heading', { name: marker, exact: true }).waitFor();
    assert.match(page.url(), new RegExp(apartment.id));
    const imageUrl = new URL(apartment.image);
    const imageResponse = await page.request.get(imageUrl.href);
    assert.equal(imageResponse.status(), 200, 'Uploaded photo is not available');
    await dashboard.screenshot({ path: '/tmp/rem-review/admin-apartments.png' });
    await dashboard.setViewportSize({ width: 390, height: 844 });
    assert.equal(await dashboard.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, 'Admin overflows on mobile');
    await dashboard.screenshot({ path: '/tmp/rem-review/admin-mobile.png' });
    await card.getByRole('button', { name: 'Unpublish', exact: true }).click();
    await card.getByRole('button', { name: 'Publish', exact: true }).waitFor();
    const hidden = await anon.from('website_apartments').select('*').eq('id', apartment.id);
    assert.deepEqual(hidden.data, []);
    await dashboard.getByRole('button', { name: 'Sign out', exact: true }).click();
    await dashboard.getByRole('heading', { name: 'Welcome back.' }).waitFor();
    await dashboard.reload();
    await dashboard.getByRole('heading', { name: 'Welcome back.' }).waitFor();
    console.log('PASS: private admin sign-in, contact → database → inbox, retry deduplication, private drafts, photo upload, publishing to catalogue/detail, unpublishing, mobile layout and sign-out.');
  } finally {
    const saved = await admin.from('website_apartments').select('*').eq('name', marker);
    for (const record of saved.data || []) {
      if (record.image.includes('/storage/v1/object/public/website-apartments/')) {
        await admin.storage.from('website-apartments').remove([record.image.split('/website-apartments/')[1]]);
      }
      await admin.from('website_apartments').delete().eq('id', record.id);
    }
    fs.writeFileSync('/tmp/rem-db-test-cleanup.json', JSON.stringify({ email: testEmail }));
    await admin.auth.signOut();
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
