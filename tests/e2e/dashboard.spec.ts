import { test, expect } from '@playwright/test';
import { DashboardPage } from '../pages/dashboard';

test('Flow 1 — Dashboard loads', async ({ page }) => {
    const dashboardPage: DashboardPage = new DashboardPage(page);
    await dashboardPage.goto();

    // stat cards are visible
    await expect(dashboardPage.cardGrid.getByText('Active Streams')).toBeVisible();

    // streams table has at least one row
    const rows = await dashboardPage.streamsTableRows.all();
    expect(rows.length).toBeGreaterThanOrEqual(1);
})