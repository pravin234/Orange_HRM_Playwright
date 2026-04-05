import { BasePage } from "./BasePage.js";
import { logger } from "../utils/logger.js";

export class LoginPage extends BasePage {
  protected pageName = "LoginPage";

  async navigate(): Promise<void> {
    logger.info("Navigating to login page", this.pageName);
    await this.goto("/web/index.php/auth/login");
    await this.waitForNavigation();
  }

  async fillUsername(username: string): Promise<void> {
    logger.info(`Filling username: ${username}`, this.pageName);
    await this.heal(["input[name='username']"]).fill(username);
  }

  async fillPassword(password: string): Promise<void> {
    logger.info("Filling password", this.pageName);
    await this.heal(["input[name='password']"]).fill(password);
  }

  async clickLoginButton(): Promise<void> {
    logger.info("Clicking login button", this.pageName);
    await this.heal(["button[type='submit']"]).click();
    await this.waitForNavigation();
  }

  async login(username: string, password: string): Promise<void> {
    logger.info(`Login attempt with username: ${username}`, this.pageName);
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickLoginButton();
    logger.info("Login successful", this.pageName);
  }
}
