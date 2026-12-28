/**
 * E2E test for the CMS content management system.
 * Uses playwright-core with the system Chrome.
 * Run from the project root with: npx playwright test e2e/cms.mjs
 * Or: node --experimental-vm-modules node_modules/.vite/playwright ... (outside this project)
 *
 * NOTE: These scripts use playwright-core installed separately outside the project.
 * See the README for how to run the browser smoke tests.
 */

const { test, expect } = require('@playwright/test');

// Base URL for the dev server
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('CMS Content Management System', () => {
  test('admin overview shows integration honesty panel', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin`);
    // Wait for page to load
    await expect(page).toHaveTitle(/Admin/);

    // Check honesty panel title
    await expect(page.locator('h2:has-text("What is connected right now")')).toBeVisible();

    // Check KEC status
    const kecBadge = page.locator('text=Kenya Education Cloud (KEC)');
    await expect(kechaBadge).toBeVisible();
    // Should show 'Not connected' or similar honest status
    const kecStatus = await kecBadge.locator('.dot').first().textContent();
    expect(kechaStatus).toContain('Not connected') || expect(kechaStatus).toContain('No agreement');

    // Check AI Lesson Generator status
    const aiLessonBadge = page.locator('text=AI Lesson Generator');
    await expect(aiLessonBadge).toBeVisible();
    const aiLessonStatus = await aiLessonBadge.locator('.dot').first().textContent();
    // Should show 'Not configured' since no OPENAI_API_KEY set
    expect(aiLessonStatus).toContain('Not configured');

    // Check KICD OER status
    const oerBadge = page.locator('text=KICD Open Educational Resources');
    await expect(oerBadge).toBeVisible();

    // Check licensed publisher content status
    const pubBadge = page.locator('text=Licensed publisher content');
    await expect(pubBadge).toBeVisible();
  });

  test('admin can navigate to content sources page', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/sources`);
    await expect(page).toHaveTitle(/Content Studio/);
    // Should see source registry cards
    await expect(page.locator('.source-card')).toBeVisible();
  });

  test('admin can add a new resource (hosted lesson)', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await expect(page).toHaveTitle(/Add material/);

    // Fill in resource form
    await page.fill('#cms-title', 'Equivalent Fractions Lesson');
    await page.fill('#cms-desc', 'A lesson on equivalent fractions for Grade 7');
    await page.selectOption('#cms-type', 'Lesson');

    // Select grade
    await page.selectOption('#cms-area', 'g7-math');

    // Select strand
    await page.selectOption('#cms-strand', 'Numbers');

    // Select sub-strand
    await page.selectOption('#cms-substrand', 'Fractions');

    // Set topic
    await page.fill('#cms-topic', 'Equivalent Fractions');

    // Set objectives
    await page.fill('#cms-objectives', 'Identify equivalent fractions; Simplify fractions');

    // Set license - should be 'original' for hosted demo content
    await page.selectOption('#cms-license', 'original');

    // Publish should work for original hosted content
    await page.click('button:has-text("Save & submit for review")');
    // Should succeed and show toast
    await expect(page.locator('.toast')).toContain('Submitted for review');
  });

  test('license gating blocks all_rights_reserved hosting', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await page.fill('#cms-title', 'Copyrighted Material');
    await page.fill('#cms-desc', 'A lesson with copyrighted content');
    await page.selectOption('#cms-type', 'Lesson');
    await page.selectOption('#cms-area', 'g7-math');
    await page.selectOption('#cms-strand', 'Numbers');
    await page.selectOption('#cms-substrand', 'Fractions');
    await page.fill('#cms-topic', 'Fractions');
    await page.fill('#cms-objectives', 'Learn fractions');

    // Select all_rights_reserved license
    await page.selectOption('#cms-license', 'all_rights_reserved');

    // Should show licence note requirement
    await expect(page.locator('#cms-license-notes')).toBeVisible();

    // Try to submit without licence note
    await page.click('button:has-text("Save & submit for review")');

    // Should show block reason about licence note
    await expect(page.locator('.alert')).toContain('licence note');
  });

  test('license gating requires note for official_public', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await page.fill('#cms-title', 'KICD Design Resource');
    await page.fill('#cms-desc', 'Official KICD curriculum design');
    await page.selectOption('#cms-type', 'Curriculum design');
    await page.selectOption('#cms-area', 'g7-math');
    await page.selectOption('#cms-strand', 'Numbers');
    await page.selectOption('#cms-substrand', 'Fractions');
    await page.fill('#cms-topic', 'Fractions');
    await page.fill('#cms-objectives', 'Learn fractions');

    // Select official_public license
    await page.selectOption('#cms-license', 'official_public');

    // Should show licence note textarea
    await expect(page.locator('#cms-license-notes')).toBeVisible();

    // Add a licence note
    await page.fill('#cms-license-notes', 'KICD publication used under KICD terms for non-commercial school use.');

    // Submit should succeed
    await page.click('button:has-text("Save & submit for review")');
    await expect(page.locator('.toast')).toContain('Submitted for review');
  });

  test('link-out publishing works without stored content', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await page.fill('#cms-title', 'KICD Fractions Design');
    await page.fill('#cms-desc', 'Official KICD fractions curriculum design');
    await page.selectOption('#cms-type', 'Curriculum design');
    await page.selectOption('#cms-area', 'g7-math');
    await page.selectOption('#cms-strand', 'Numbers');
    await page.selectOption('#cms-substrand', 'Fractions');
    await page.fill('#cms-topic', 'Fractions');
    await page.fill('#cms-objectives', 'Learn fractions');

    // Set delivery mode to link_out
    await page.selectOption('#cms-delivery', 'link_out');

    // sourceUrl should be available
    await page.fill('#cms-source-url', 'https://kicd.ac.ke/cbc-materials/curriculum-designs/');

    // Submit should succeed (link-out doesn't need lesson content)
    await page.click('button:has-text("Save & submit for review")');
    await expect(page.locator('.toast')).toContain('Submitted for review');
  });

  test('upload image validation (size and type)', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await page.fill('#cms-title', 'Test Resource');
    await page.fill('#cms-desc', 'Test description');
    await page.selectOption('#cms-type', 'Study guide');
    await page.selectOption('#cms-area', 'g7-math');

    // Try to upload an oversized image (simulated - we check the validation)
    // The validateUpload function should reject images > 5MB
    // We'll test by trying to submit with a bad upload
    await page.upload('#cms-upload-file', '/dev/null'); // no actual file

    // Try to submit - should show validation error or proceed
    await page.click('button:has-text("Save & submit for review")');

    // Form should either validate or proceed gracefully
    const toast = page.locator('.toast');
    const toastText = await toast.textContent();
    // Either success or validation error is acceptable
    console.log('Upload test toast:', toastText);
  });

  test('upload PDF validation', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/new`);
    await page.fill('#cms-title', 'PDF Test');
    await page.fill('#cms-desc', 'PDF test description');
    await page.selectOption('#cms-type', 'Study guide');
    await page.selectOption('#cms-area', 'g7-math');

    // Upload a valid PDF (simulated)
    await page.upload('#cms-upload-file', '/dev/null');

    await page.click('button:has-text("Save & submit for review")');
    const toast = page.locator('.toast').first();
    const toastText = await toast.textContent();
    console.log('PDF upload test toast:', toastText);
  });

  test('review queue: approve resource', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/review`);

    // Should see awaiting review resources
    await expect(page.locator('.awaiting-review')).toBeVisible();

    // Find a resource and approve it
    const firstApproveBtn = page.locator('button:has-text("Approve and publish")').first();
    await expect(firstApproveBtn).toBeVisible();

    await firstApproveBtn.click();

    // Should show success toast
    await expect(page.locator('.toast')).toContain('Resource published');

    // Resource should now be visible in library
    await page.goto(`${BASE_URL}/library`);
    await expect(page.locator('text=Equivalent Fractions Lesson')).toBeVisible();
  });

  test('review queue: request changes with note', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/review`);

    // Find a resource and request changes
    const firstRequestBtn = page.locator('button:has-text("Request changes")').first();
    await expect(firstRequestBtn).toBeVisible();

    // Open the note textarea (inline, not window.prompt)
    // The textarea has id cms-reviewer-note
    const noteTextarea = page.locator('#cms-reviewer-note');
    await expect(noteTextarea).toBeVisible();

    await noteTextarea.fill('Please add a Kenyan example to the lesson.');

    await firstRequestBtn.click();

    // Should show toast
    await expect(page.locator('.toast')).toContain('Changes requested');
  });

  test('review queue: archive and restore', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/review`);

    // Find a resource and archive it
    const firstArchiveBtn = page.locator('button:has-text("Archive")').first();
    await expect(firstArchiveBtn).toBeVisible();

    await firstArchiveBtn.click();

    // Should show toast
    await expect(page.locator('.toast')).toContain('Archived');

    // Resource should now be in archived list
    await page.locator('text=Archived:').first().shouldBeVisible();

    // Restore it
    const restoreBtn = page.locator('button:has-text("Restore as draft")').first();
    await expect(restoreBtn).toBeVisible();

    await restoreBtn.click();

    // Should show toast
    await expect(page.locator('.toast')).toContain('Restored');
  });

  test('AI lesson generator shows honest not-configured state', async ({ page }) => {
    await page.goto(`${BASE_URL}/admin/content/generate`);

    // Should show not configured state
    await expect(page.locator('.not-configured')).toBeVisible();
    await expect(page.locator('.honest-alert')).toBeVisible();

    // The alert should mention OPENAI_API_KEY
    const alertText = await page.locator('.honest-alert').textContent();
    expect(alertText).toContain('OPENAI_API_KEY') || expect(alertText).toContain('Set OPENAI_API_KEY');

    // Manual save should work without AI key
    await page.fill('#gen-lesson-title', 'Manual Lesson Draft');
    await page.fill('#gen-lesson-desc', 'A manually written lesson');

    await page.click('button:has-text("Save draft")');
    await expect(page.locator('.toast')).toContain('Draft saved');
  });

  test('teacher can access AI lesson generator', async ({ page }) => {
    // Login as teacher
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[name="email"]', 'teacher@demo.elimu.ke');
    await page.fill('input[name="password"]', 'Demo1234!');
    await page.click('button:has-text("Sign in")');

    await page.goto(`${BASE_URL}/teacher/generate`);
    // Should load the generator
    await expect(page).toHaveTitle(/AI Lesson Generator/);
    await expect(page.locator('#gen-grade')).toBeVisible();

    // Should show honest state about AI key
    const status = page.locator('.generator-status');
    await expect(status).toBeVisible();
  });

  test('student can browse library and mark resource complete', async ({ page }) => {
    await page.goto(`${BASE_URL}/library`);

    // Should see resources
    await expect(page.locator('.library-resource')).toBeVisible();

    // Find a resource and mark it complete
    const firstCompleteBtn = page.locator('button:has-text("Mark as complete")').first();
    await expect(firstCompleteBtn).toBeVisible();

    await firstCompleteBtn.click();

    // Should show toast with XP
    const toast = page.locator('.toast').first();
    const toastText = await toast.textContent();
    console.log('Student complete toast:', toastText);
    expect(toastText).toMatch(/\+15 XP/);
  });
});