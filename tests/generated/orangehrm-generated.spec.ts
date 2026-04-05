import { test, expect } from "../../src/fixtures/pageFixtures.js";

test("Login with default credentials", async ({ loginPage, dashboardPage }) => {
  // AAA Pattern: Arrange
  const username = "Admin";
  const password = "admin123";

  // Act
  await loginPage.navigate();
  await loginPage.login(username, password);

  // Assert
  expect(await dashboardPage.isDashboardVisible()).toBe(true);
  await expect(dashboardPage.dashboardHeading).toBeVisible();
});

test("Open My Info and verify page title", async ({
  loginPage,
  dashboardPage,
  personalDetailsPage,
}) => {
  // AAA Pattern: Arrange
  const username = "Admin";
  const password = "admin123";

  // Act - Login
  await loginPage.navigate();
  await loginPage.login(username, password);

  // Act - Navigate
  await dashboardPage.navigateToMyInfo();

  // Assert
  expect(await personalDetailsPage.isPersonalDetailsVisible()).toBe(true);
  await expect(personalDetailsPage.personalDetailsHeading).toBeVisible();
});
