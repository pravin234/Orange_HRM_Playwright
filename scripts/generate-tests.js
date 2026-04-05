import fs from "fs";
import path from "path";

const projectRoot = process.cwd();
const planPath = path.join(projectRoot, "test-planner", "orangehrm-plan.json");
const outputDir = path.join(projectRoot, "tests", "generated");
const outputPath = path.join(outputDir, "orangehrm-generated.spec.ts");

if (!fs.existsSync(planPath)) {
  console.error(`Planner file not found: ${planPath}`);
  process.exit(1);
}

const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
const lines = [];

const escapeLiteral = (value = "") =>
  String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');

lines.push("import { test, expect } from '@playwright/test';");
lines.push("");
lines.push(
  `const baseUrl = '${escapeLiteral("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login")}';`,
);
lines.push("");

for (const testDefinition of plan.tests) {
  lines.push(
    `test('${testDefinition.title.replace(/'/g, "\\'")}', async ({ page }) => {`,
  );

  for (const step of testDefinition.steps) {
    switch (step.action) {
      case "goto":
        lines.push(`  await page.goto('${step.url || "/"}');`);
        break;
      case "fill":
        lines.push(
          `  await page.locator("${escapeLiteral(step.target)}").fill("${escapeLiteral(step.value)}");`,
        );
        break;
      case "click":
        lines.push(
          `  await page.locator("${escapeLiteral(step.target)}").click();`,
        );
        break;
      case "expect":
        if (step.state === "visible") {
          lines.push(
            `  await expect(page.locator("${escapeLiteral(step.target)}")).toBeVisible();`,
          );
        } else if (step.state === "hidden") {
          lines.push(
            `  await expect(page.locator("${escapeLiteral(step.target)}")).toBeHidden();`,
          );
        } else {
          lines.push(
            `  await expect(page.locator("${escapeLiteral(step.target)}")).toBeVisible();`,
          );
        }
        break;
      default:
        lines.push(`  // Unsupported action: ${step.action}`);
    }
  }

  lines.push("});");
  lines.push("");
}

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

fs.writeFileSync(outputPath, lines.join("\n"), "utf8");
console.log(`Generated test spec: ${outputPath}`);
