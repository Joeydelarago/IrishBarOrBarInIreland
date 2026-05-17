import { test, expect } from "@playwright/test";

test("loads the daily round UI", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Irish Bar or Bar in Ireland" })).toBeVisible();
  await expect(page.locator("#round-label")).toHaveText("1 / 10");
  await expect(page.locator("#score-label")).toHaveText("0 / 10");
  await expect(page.getByRole("button", { name: "Bar in Ireland" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Irish bar abroad" })).toBeVisible();
  await expect(page.locator("#venue-image")).toBeVisible();
});

test("reveals the round location after a guess", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Bar in Ireland" }).click();

  await expect(page.locator("#feedback-detail")).toContainText("Location:");
  await expect(page.getByRole("button", { name: /Next round|See score/ })).toBeVisible();
});

test("uses the dated fallback folder content", async ({ page }) => {
  await page.goto("/");

  await expect
    .poll(async () => page.locator("#venue-image").getAttribute("src"))
    .toMatch(/17-05-2026\/.*\.(jpg|jpeg|png)/i);
});

test("restores progress after a reload during the same daily run", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Bar in Ireland" }).click();
  await page.getByRole("button", { name: "Next round" }).click();

  await expect(page.locator("#round-label")).toHaveText("2 / 10");
  await page.reload();

  await expect(page.locator("#round-label")).toHaveText("2 / 10");
  await expect(page.locator("#summary-card")).toBeHidden();
  await expect(page.locator("#venue-image")).toBeVisible();
});

test("shows the same first round for separate players on the same day", async ({ browser }) => {
  const firstContext = await browser.newContext();
  const secondContext = await browser.newContext();
  const firstPage = await firstContext.newPage();
  const secondPage = await secondContext.newPage();

  await firstPage.goto("/");
  await secondPage.goto("/");

  await expect(firstPage.locator("#venue-image")).toHaveAttribute(
    "src",
    await secondPage.locator("#venue-image").getAttribute("src")
  );

  await firstContext.close();
  await secondContext.close();
});

test("restores the completed same-day result on revisit", async ({ page }) => {
  await page.goto("/");

  for (let round = 0; round < 10; round += 1) {
    await page.getByRole("button", { name: "Bar in Ireland" }).click();
    await page.getByRole("button", { name: /Next round|See score/ }).click();
  }

  await expect(page.locator("#summary-card")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toContainText("You scored");

  await page.reload();

  await expect(page.locator("#summary-card")).toBeVisible();
  await expect(page.locator("#round-label")).toHaveText("10 / 10");
  await expect(page.locator("#venue-image")).toBeHidden();
  await expect(page.locator("#summary-list")).toContainText(/Kitties|MuttonLane|De Barra/);
  await expect(page.getByText("Today's puzzle is complete.")).toBeVisible();
});
