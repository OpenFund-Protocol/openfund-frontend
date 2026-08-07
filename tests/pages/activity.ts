import { Page, Locator } from '@playwright/test';

export class ActivityPage {
    readonly page: Page;
    readonly URL: string = 'http://localhost:5173/activity';

    readonly activityRows: Locator;

    constructor(page: Page) {
        this.page = page;

        this.activityRows = this.page.locator('[class*="flex items-start"]');
    }

    async goto() {
        await this.page.goto(this.URL);
    }
}