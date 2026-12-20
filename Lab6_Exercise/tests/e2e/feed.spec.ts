import { expect, test } from "@playwright/test";

test.describe("Lab 6 #JusticeForHimassTanVuu Social Evidence Feed E2E", () => {
  test("renders accessible heading, stories strip, and interactive evidence buttons", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: /#JusticeForHimassTanVuu Social Evidence Feed/i }),
    ).toBeVisible();

    const verifyButton = page.getByRole("button", { name: /Verify evidence from S3T_Moderator/i });
    await expect(verifyButton).toHaveAttribute("aria-pressed", "true");
    await verifyButton.click();
    await expect(verifyButton).toHaveAttribute("aria-pressed", "false");
  });

  test("opens accessible Reporter Login <dialog> modal with labeled inputs", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: /Reporter Login/i }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await expect(dialog.getByLabel("Display Handle")).toBeVisible();
    await expect(dialog.getByLabel("Email")).toBeVisible();
    await expect(dialog.getByLabel("Passphrase")).toBeVisible();

    await dialog.getByRole("button", { name: /Continue/i }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();
  });
});
