import { test, expect } from '@playwright/test';

test('API, evidence, graduation and a reversible simulation', async ({page})=>{
  const response=page.waitForResponse(r=>r.url().endsWith('/api/analyze'));
  await page.goto('/');
  const reply=await response;
  expect(reply.status()).toBe(200);
  expect(reply.request().postData()).not.toContain('Rivera');
  await expect(page.locator('.ring')).toHaveText('78%');
  await page.locator('.score .link').click();
  await expect(page.getByText('Scored by the Match Insights API')).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.getByText('Graduation date outside range').click();
  await expect(page.getByText(/Field of study · Matches/)).toBeVisible();
  await page.locator('.chip').filter({hasText:'Python'}).click();
  const skills = page.getByRole('tabpanel', { name: 'Skills breakdown' });
  await expect(skills.getByText(/Built REST APIs in Python/)).toBeVisible();
  await page.getByRole('tab',{name:'What if?'}).click();
  await page.locator('.choice').filter({hasText:'React'}).click();
  await expect(page.locator('.simulation')).toContainText('92%');
  await expect(page.locator('.ring')).toHaveText('78%');
  await page.getByText('Reset simulation').click();
  await expect(page.locator('.simulation')).toContainText('+0 pts');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});

test('rewrite preserves the original and PDF import reanalyzes', async ({page})=>{
  await page.goto('/');
  await page.getByRole('tab',{name:'Improvements'}).click();
  await page.getByText('Rewrite a bullet').click();
  await expect(page.locator('#draft')).toHaveValue(/450 students/);
  await page.getByText('Save copy & reanalyze').click();
  await expect(page.locator('.file-select')).toContainText('Revised');
  await page.locator('.file-select').click();
  await expect(page.getByText('Sam_Rivera_Resume.pdf',{exact:true})).toBeVisible();
  await page.getByText('Upload or paste résumé').click();
  await page.locator('input[type=file]').setInputFiles('docs/examples/Lee_Chen_Engineering.pdf');
  await expect(page.locator('#source')).toHaveValue(/Lee Chen/);
  await page.getByText('Analyze résumé',{exact:true}).click();
  await expect(page.locator('.ring')).toHaveText('100%');
  await expect(page.getByText('All eligibility checks match')).toBeVisible();
});

test('blocked API still allows private local analysis',async ({page})=>{
  await page.route('**/api/analyze',route=>route.abort());
  await page.goto('/');
  await page.locator('.score .link').click();
  await expect(page.getByText(/Local scoring/)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByText('Back to jobs').click();
  await page.locator('.job-row').filter({hasText:'Data Science Intern'}).click();
  await expect(page.locator('.ring')).toHaveText('72%');
});
