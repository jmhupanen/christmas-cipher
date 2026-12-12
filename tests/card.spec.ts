import { test, expect } from "@playwright/test";

test("compose, listen, unlock and replay", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        speak: (u: SpeechSynthesisUtterance) => {
          document.body.dataset.spoken = u.lang + u.text;
        },
        cancel: () => {
          delete document.body.dataset.spoken;
        },
      },
    });
  });
  await page.goto("/");
  const press = (name: string) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.locator("#text").fill("🎄");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator("#text").fill("Hyvää joulua!");
  await expect(page.locator(".count")).toContainText("20");
  await press("FI");
  await press("Lue ääneen");
  await expect(page.locator("body")).toHaveAttribute(
    "data-spoken",
    "fi-FIHyvää joulua!",
  );
  await press("Pysäytä");
  await press("EN");
  await page.locator("#password").fill("kuusi");
  await page.locator("#password").press("Enter");
  const code = await page.locator(".output").innerText();
  expect(code).toMatch(/^([A-Z0-9]{5} ){3}[A-Z0-9]{5}$/);
  await page.reload();
  await expect(page.locator("#text")).toHaveValue("");
  await press("Open a wish");
  await page.locator("#text").fill("17QTY AEXEM FGS8H 6DJMP");
  await page.locator("#password").fill("wrong");
  await press("Open my wish");
  await expect(page.getByRole("alert")).toBeVisible();
  await page.locator("#text").fill(code.toLowerCase());
  await page.locator("#password").fill("kuusi");
  await press("Open my wish");
  await expect(page.locator(".output")).toHaveText("Hyvää joulua!");
  await press("Read aloud");
  await expect(page.locator("body")).toHaveAttribute(
    "data-spoken",
    "en-USHyvää joulua!",
  );
  await press("Open another");
  await expect(page.locator("body")).not.toHaveAttribute("data-spoken");
});
test("mobile, reduced motion and missing voice", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    Object.defineProperty(window, "speechSynthesis", { value: undefined }),
  );
  await page.goto("/");
  await expect(page.locator(".app")).toHaveClass(/still/);
  await page.locator("#text").fill("Merry Christmas");
  await page.locator(".audio").click();
  await expect(page.getByRole("alert")).toContainText("voice");
  for (const lang of ["FI", "EN"]) {
    await page.getByText(lang, { exact: true }).click();
    expect(
      await page
        .locator(".paper")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBe(true);
  }
});
