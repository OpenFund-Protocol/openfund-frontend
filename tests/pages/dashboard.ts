import { Page, Locator } from '@playwright/test';

export class DashboardPage {
    readonly page: Page;
    readonly URL: string = 'http://localhost:5173/';

    readonly cardGrid: Locator;
    readonly streamsTable: Locator;
    readonly streamsTableRows: Locator;

    constructor(page: Page) {
        this.page = page;

        this.cardGrid = this.page.locator('[class*="grid-cols-4"]');
        this.streamsTable = this.page.locator('.w-full.text-left');
        this.streamsTableRows = this.streamsTable.locator('tbody tr');
    }

    async goto() {
        await this.page.goto(this.URL);
    }
}