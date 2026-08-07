import { Page, Locator } from '@playwright/test';

export class ProjectPage {
    readonly page: Page;
    readonly baseURL: string = 'http://localhost:5173/projects/';

    readonly heroCard: Locator;
    readonly projectName: Locator;

    readonly contributorsTab: Locator;
    readonly streamsTab: Locator;
    readonly milestonesTab: Locator;

    readonly bottomPanel: Locator; // bottom panel with both tabs and each tab corresponding content
    readonly bottomPanelContent: Locator; // corresponding tab content

    constructor(page: Page) {
        this.page = page;

        this.heroCard = this.page.locator('div[class*="sm:flex-row"]');
        this.projectName = this.heroCard.locator('h1.text-xl');

        this.contributorsTab = this.page.getByRole('button', { name: 'contributors' });
        this.streamsTab = this.page.getByRole('button', { name: 'streams' });
        this.milestonesTab = this.page.getByRole('button', { name: 'milestones' });

        this.bottomPanel = this.page.locator('[class*="backdrop-blur-sm p-0"]');
        this.bottomPanelContent = this.bottomPanel.locator('[class="p-6"]');
    }

    async goto() {
        await this.page.goto(this.baseURL);
    }

    async gotoProject(id: string) {
        await this.page.goto(this.baseURL + id);
    }

    async gotoContributorsTab() {
        await this.contributorsTab.click();
    }

    async gotoStreamsTab() {
        await this.streamsTab.click();
    }

    async gotoMilestonesTab() {
        await this.milestonesTab.click();
    }
}