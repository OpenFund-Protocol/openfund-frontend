import { Page, Locator } from '@playwright/test';

export class CreateStreamPage {
    readonly page: Page;
    readonly URL: string = 'http://localhost:5173/create-stream';

    readonly connectWalletButton: Locator;
    readonly projectIdTextbox: Locator;
    readonly monthlyRateTextbox: Locator
    readonly walletAddressTextbox: Locator;
    readonly sharePercentageNumberTextbox: Locator;
    readonly labelTextbox: Locator;
    readonly createStreamButton: Locator;

    readonly walletRequiredMessage: Locator;
    readonly projectIdErrorMessage: Locator;
    readonly monthlyRateErrorMessage: Locator;
    readonly walletAddressErrorMessage: Locator;

    constructor(page: Page) {
        this.page = page;

        this.connectWalletButton = this.page.getByRole('button', { name: 'Connect Wallet' });
        this.projectIdTextbox = this.page.locator('#project-id');
        this.monthlyRateTextbox = this.page.locator('#monthly-rate');
        this.walletAddressTextbox = this.page.locator('#wallet-address');
        this.sharePercentageNumberTextbox = this.page.locator('#share-%');
        this.labelTextbox = this.page.locator('#label-(optional)');
        this.createStreamButton = this.page.getByRole('button', { name: 'Create Stream' });

        this.walletRequiredMessage = this.page.getByText('Wallet Required');
        this.projectIdErrorMessage = this.page.getByText('Project ID is required');
        this.monthlyRateErrorMessage = this.page.getByText('Enter a valid monthly rate');
        this.walletAddressErrorMessage = this.page.getByText('All split addresses must be filled');
    }

    async goto() {
        await this.page.goto(this.URL);
    }

    async createNewStream(projectId: string, monthlyRate: string, walletAddress: string) {
        await this.connectWalletButton.click();
        await this.projectIdTextbox.fill(projectId);
        await this.monthlyRateTextbox.fill(monthlyRate);
        await this.walletAddressTextbox.fill(walletAddress);
        await this.createStreamButton.click();
    }
}

