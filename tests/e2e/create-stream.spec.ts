import { test, expect } from '@playwright/test';
import { CreateStreamPage } from '../pages/create-stream';

test('Flow 3 — Create Stream — wallet not connected', async ({ page }) => {
    const createStreamPage: CreateStreamPage = new CreateStreamPage(page);
    await createStreamPage.goto();
    await expect(createStreamPage.walletRequiredMessage).toBeVisible();
});

test('Flow 4 — Create Stream — form validation', async ({ page }) => {

    await page.addInitScript(() => {

        (globalThis as any).ethereum = {

            request: async ({ method }: { method: string }) => {

                if (method === 'eth_requestAccounts') {
                    return [
                        '0xDEADCODE'
                    ];
                }

                if (method === 'eth_chainId') {
                    return '0x1a23';
                }

                return null;
            },

            on: () => { },
            removeListener: () => { }
        };

    });

    const createStreamPage = new CreateStreamPage(page);
    await createStreamPage.goto();

    await createStreamPage.createNewStream('', '', '');

    await expect(createStreamPage.projectIdErrorMessage).toBeVisible();
    await expect(createStreamPage.monthlyRateErrorMessage).toBeVisible();
    await expect(createStreamPage.walletAddressErrorMessage).toBeVisible();
});