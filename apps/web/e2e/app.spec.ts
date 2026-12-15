import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load homepage with Imp character and CTA', async ({ page }) => {
    await expect(page.locator('text=Привет! Я Имп')).toBeVisible();
    await expect(page.locator('text=Что подтягиваем?')).toBeVisible();
    await expect(page.locator('text=Попробовать бесплатно')).toBeVisible();
  });

  test('should display subject chips', async ({ page }) => {
    const chips = page.locator('[role="button"]').filter({ hasText: /Математика|Русский|Английский|Информатика/ });
    await expect(chips.first()).toBeVisible();
  });

  test('should display grade select', async ({ page }) => {
    await expect(page.locator('text=Класс или цель')).toBeVisible();
    await expect(page.locator('select, [role="combobox"]')).toBeVisible();
  });

  test('should navigate to demo lesson on CTA click', async ({ page }) => {
    await page.click('text=Попробовать бесплатно');
    await expect(page).toHaveURL(/\/demo\/lessons\//);
  });
});

test.describe('Demo Lesson Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/demo/lessons/math/5');
  });

  test('should load demo lesson page', async ({ page }) => {
    await expect(page.locator('text=Дробь')).toBeVisible();
    await expect(page.locator('text=Начать демо-урок')).toBeVisible();
  });

  test('should start lesson and show first question', async ({ page }) => {
    await page.click('text=Начать демо-урок');
    await expect(page.locator('[data-testid="lesson-player"]')).toBeVisible();
    await expect(page.locator('text=Вопрос 1 из')).toBeVisible();
  });

  test('should answer question and show explanation for wrong answer', async ({ page }) => {
    await page.goto('/demo/lessons/math/5');
    await page.click('text=Начать демо-урок');
    
    const wrongOption = page.locator('[data-testid="option"]').first();
    await wrongOption.click();
    
    await expect(page.locator('text=Объяснение')).toBeVisible({ timeout: 10000 });
  });

  test('should complete lesson and show results', async ({ page }) => {
    await page.goto('/demo/lessons/math/5');
    await page.click('text=Начать демо-урок');
    
    for (let i = 0; i < 3; i++) {
      const correctOption = page.locator('[data-testid="option"][data-correct="true"]');
      if (await correctOption.count() > 0) {
        await correctOption.first().click();
      } else {
        await page.locator('[data-testid="option"]').first().click();
      }
      await page.waitForTimeout(500);
    }
    
    await expect(page.locator('text=Урок завершен')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('text=XP')).toBeVisible();
  });
});

test.describe('Authentication', () => {
  test('should show login page', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('text=Вход')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('should show registration page', async ({ page }) => {
    await page.goto('/register');
    await expect(page.locator('text=Регистрация')).toBeVisible();
  });
});

test.describe('PWA Features', () => {
  test('should have manifest.json', async ({ page }) => {
    const response = await page.request.get('/manifest.json');
    expect(response.ok()).toBeTruthy();
    const manifest = await response.json();
    expect(manifest.display).toBe('standalone');
    expect(manifest.theme_color).toBe('#1F5BFF');
  });

  test('should have service worker registered', async ({ page }) => {
    await page.goto('/');
    const swRegistered = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready;
      return !!registration;
    });
    expect(swRegistered).toBeTruthy();
  });

  test('should work offline', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    await page.context().setOffline(true);
    await page.reload();
    
    await expect(page.locator('text=Вы офлайн')).toBeVisible({ timeout: 5000 });
    await page.context().setOffline(false);
  });
});