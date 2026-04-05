import { test as base, type Page } from "@playwright/test";
import { LoginPage } from "../pages/LoginPage.js";
import { DashboardPage } from "../pages/DashboardPage.js";
import { PersonalDetailsPage } from "../pages/PersonalDetailsPage.js";

type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  personalDetailsPage: PersonalDetailsPage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }: { page: Page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page }: { page: Page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  personalDetailsPage: async ({ page }: { page: Page }, use) => {
    const personalDetailsPage = new PersonalDetailsPage(page);
    await use(personalDetailsPage);
  },
});

export { expect } from "@playwright/test";
