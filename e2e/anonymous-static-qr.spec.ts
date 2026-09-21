import { test, expect } from "@playwright/test";

test.describe("Anonymous static QR generation", () => {
  test("home -> create -> URL QR -> preview -> download, with no account", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /free qr codes with your logo/i })).toBeVisible();

    // Styled as a link-navigating button (Base UI `render`), so its
    // accessible role is "button" even though it's really an <a href>.
    await page.getByRole("button", { name: "Create a Free QR Code" }).click();
    // Critically: no redirect to /login — static QR never requires an account.
    await expect(page).toHaveURL(/\/create$/);

    await page.getByRole("radio", { name: /website url/i }).click();
    await page.getByLabel("Website URL").fill("https://example.com/test-page");

    const preview = page.getByRole("img", { name: "Generated QR code" });
    await expect(preview.locator("canvas")).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "PNG" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^qrforge-url-\d{4}-\d{2}-\d{2}\.png$/);
  });

  test("stays on /create with no redirect to login (no account required)", async ({ page }) => {
    await page.goto("/create");
    await expect(page).toHaveURL(/\/create$/);
    await expect(page.getByRole("heading", { name: "Create a QR code" })).toBeVisible();
  });

  test("rejects a javascript: URL with a clear inline error, not a generated code", async ({ page }) => {
    await page.goto("/create?type=url");
    await page.getByLabel("Website URL").fill("javascript:alert(1)");

    await expect(page.getByText(/aren't supported/i)).toBeVisible();
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toHaveCount(0);
  });

  test("supports Wi-Fi, vCard, and location QR content end to end", async ({ page }) => {
    await page.goto("/create?type=wifi");
    await page.getByLabel("Network name (SSID)").fill("Test Network");
    await page.getByLabel("Password").fill("password123");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();

    await page.goto("/create?type=vcard");
    await page.getByLabel("First name").fill("Jane");
    await page.getByLabel("Last name").fill("Doe");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();

    await page.goto("/create?type=location");
    await page.getByLabel("Latitude").fill("40.7128");
    await page.getByLabel("Longitude").fill("-74.0060");
    await expect(page.getByRole("img", { name: "Generated QR code" }).locator("canvas")).toBeVisible();
  });
});
