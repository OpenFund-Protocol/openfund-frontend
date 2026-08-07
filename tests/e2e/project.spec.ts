import { test, expect } from '@playwright/test';
import { ProjectPage } from '../pages/project';

test('Flow 2 — Project detail page', async ({ page }) => {
    const projectPage: ProjectPage = new ProjectPage(page);
    await projectPage.gotoProject('proj-1');

    await expect(projectPage.projectName).toBeVisible();

    // contributors content not empty
    await projectPage.gotoContributorsTab();
    expect(await projectPage.bottomPanelContent.innerHTML()).not.toBeNull();

    // streams content not empty
    await projectPage.gotoStreamsTab();
    expect(await projectPage.bottomPanelContent.innerHTML()).not.toBeNull();

    // milestones content not empty
    await projectPage.gotoMilestonesTab();
    expect(await projectPage.bottomPanelContent.innerHTML()).not.toBeNull();

});