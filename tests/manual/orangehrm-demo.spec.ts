import { test, expect } from "../../src/fixtures/pageFixtures.js";
import { TestData } from "../../src/utils/testData.js";

test.describe("OrangeHRM demo app", () => {
  test("login with default credentials and verify dashboard", async ({
    loginPage,
    dashboardPage,
  }) => {
    // AAA Pattern: Arrange
    const username = TestData.username;
    const password = TestData.password;

    // Act
    await loginPage.navigate();
    await loginPage.login(username, password);

    // Assert
    expect(await dashboardPage.isDashboardVisible()).toBe(true);
    await expect(dashboardPage.dashboardHeading).toBeVisible();
  });

  test("navigate to My Info and verify page header", async ({
    loginPage,
    dashboardPage,
    personalDetailsPage,
  }) => {
    // AAA Pattern: Arrange
    const username = TestData.username;
    const password = TestData.password;

    // Act - Login
    await loginPage.navigate();
    await loginPage.login(username, password);

    // Act - Navigate to My Info
    await dashboardPage.navigateToMyInfo();

    // Assert
    expect(await personalDetailsPage.isPersonalDetailsVisible()).toBe(true);
    await expect(personalDetailsPage.personalDetailsHeading).toBeVisible();
  });
});
