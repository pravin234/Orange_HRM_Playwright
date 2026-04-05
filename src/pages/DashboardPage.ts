import { expect, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage.js";
import { logger } from "../utils/logger.js";

export class DashboardPage extends BasePage {
  protected pageName = "DashboardPage";

  get dashboardHeading(): Locator {
    return this.heal(["h6:has-text('Dashboard')"]);
  }

  get mainMenu(): Locator {
    return this.page.locator(".oxd-main-menu");
  }

  async isDashboardVisible(): Promise<boolean> {
    logger.info("Checking if dashboard is visible", this.pageName);
    try {
      await expect(this.dashboardHeading).toBeVisible();
      logger.info("Dashboard is visible", this.pageName);
      return true;
    } catch (error) {
      logger.warn("Dashboard is not visible", this.pageName, error);
      return false;
    }
  }

  async navigateToMyInfo(): Promise<void> {
    logger.info("Navigating to My Info page", this.pageName);
    await this.heal(["a[href='/web/index.php/pim/viewMyDetails']"]).click();
    await this.waitForNavigation();
    logger.info("Successfully navigated to My Info page", this.pageName);
  }
}
