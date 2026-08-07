import { test, expect } from '@playwright/test';
import { ActivityPage } from '../pages/activity';

test('Flow 5 — Activity page', async ({ page }) => {
    const activityPage = new ActivityPage(page);

    await activityPage.goto();

    await expect(activityPage.activityRows.nth(0)).toBeVisible();
});