import { expect, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage.js";
import { logger } from "../utils/logger.js";

export class PersonalDetailsPage extends BasePage {
  protected pageName = "PersonalDetailsPage";

  get personalDetailsHeading(): Locator {
    return this.heal(["h6:has-text('Personal Details')"]);
  }

  get employeeNameHeading(): Locator {
    return this.page.locator("h6").nth(1);
  }

  async isPersonalDetailsVisible(): Promise<boolean> {
    logger.info("Checking if Personal Details page is visible", this.pageName);
    try {
      await expect(this.personalDetailsHeading).toBeVisible();
      logger.info("Personal Details page is visible", this.pageName);
      return true;
    } catch (error) {
      logger.warn("Personal Details page is not visible", this.pageName, error);
      return false;
    }
  }

  async getEmployeeName(): Promise<string> {
    logger.info("Retrieving employee name", this.pageName);
    const name = (await this.employeeNameHeading.textContent()) || "";
    logger.info(`Employee name: ${name}`, this.pageName);
    return name;
  }
}
