import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should redirect to signin page when not authenticated', async ({
    page,
  }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/signin');
  });

  test('should show signin form', async ({ page }) => {
    await page.goto('/signin');
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  });

  test('should navigate to signup page', async ({ page }) => {
    await page.goto('/signin');
    await page.getByRole('link', { name: 'Sign up' }).click();
    await expect(page).toHaveURL('/signup');
    await expect(
      page.getByRole('heading', { name: 'Create Account' })
    ).toBeVisible();
  });

  test('should show signup form', async ({ page }) => {
    await page.goto('/signup');
    await expect(page.getByLabel('Name')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign Up' })).toBeVisible();
  });
});
