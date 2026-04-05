import type { Locator, Page } from "@playwright/test";
import { logger } from "../utils/logger.js";
import { Config } from "../utils/config.js";

export abstract class BasePage {
  readonly page: Page;
  readonly baseURL: string;
  protected pageName: string = "BasePage";

  constructor(page: Page) {
    this.page = page;
    this.baseURL = Config.getInstance().get().baseURL;
  }

  async goto(path: string): Promise<void> {
    const fullUrl = `${this.baseURL}${path}`;
    logger.info(`Navigating to ${fullUrl}`, this.pageName);
    try {
      await this.page.goto(fullUrl);
      logger.info(`Successfully navigated to ${path}`, this.pageName);
    } catch (error) {
      logger.error(`Failed to navigate to ${fullUrl}`, this.pageName, error);
      throw error;
    }
  }

  protected heal(selectorPaths: string[]): Locator {
    // Use first matching selector from the chain
    logger.debug(`Using selector: ${selectorPaths[0]}`, this.pageName, {
      selectorChain: selectorPaths,
    });
    return this.page.locator(selectorPaths[0]).first();
  }

  async waitForNavigation(): Promise<void> {
    logger.debug(`Waiting for page load`, this.pageName);
    try {
      await this.page.waitForLoadState("load");
      logger.debug(`Page load completed`, this.pageName);
    } catch (error) {
      logger.error(`Page load timeout`, this.pageName, error);
      throw error;
    }
  }
}
