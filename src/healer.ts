import type { Locator, Page } from "@playwright/test";

export type SelectorChain = string[];

export function heal(page: Page, selectorPaths: SelectorChain): Locator {
  // Return the first selector as a chainable Locator
  // Playwright will raise appropriate errors if the element doesn't exist
  // when attempting interaction (fill, click, etc.)
  return page.locator(selectorPaths[0]).first();
}
