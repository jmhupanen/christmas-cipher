import { expect, test } from "@playwright/test";

const endpoint = "https://speech.example.test/speech";
test.skip(process.env.VITE_SPEECH_URL !== endpoint, "Requires mock speech build");

test("cloud consent, replay, stop and device fallback", async ({ page }) => {
  const requests: unknown[] = [];
  let prompts = 0;
  page.on("dialog", async (dialog) => {
    prompts++;
    await dialog.accept();
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        speak: (u: SpeechSynthesisUtterance) => document.body.dataset.spoken = u.text,
        cancel: () => {},
      },
    });
  });
  await page.route(endpoint, async (route) => {
    requests.push(route.request().postDataJSON());
    if (requests.length > 1) return route.fulfill({ status: 429 });
    // One second of silence, decoded by the real browser audio pipeline.
    const wav = Buffer.alloc(8044, 128);
    wav.write("RIFF");
    wav.writeUInt32LE(8036, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(8000, 24);
    wav.writeUInt32LE(8000, 28);
    wav.writeUInt16LE(1, 32);
    wav.writeUInt16LE(8, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(8000, 40);
    await route.fulfill({ contentType: "audio/wav", body: wav });
  });
  await page.goto("/");
  await page.locator("#text").fill("Joulu");
  await page.locator("#password").fill("secret");
  await page.getByText("FI", { exact: true }).click();
  const button = page.locator(".audio");
  await button.click();
  await expect(button).toHaveText("Lue ääneen");
  await button.click();
  await expect(button).toHaveText("Pysäytä");
  await button.click();
  expect(prompts).toBe(1);
  expect(requests).toEqual([{ text: "Joulu", lang: "fi" }]);
  await page.locator("#text").fill("Toivotus");
  await button.click();
  await expect(page.locator("body")).toHaveAttribute("data-spoken", "Toivotus");
});

test("stopping an outstanding request prevents fallback", async ({ page }) => {
  page.on("dialog", dialog => dialog.accept());
  await page.route(endpoint, async route => {
    await page.getByRole("button", { name: "Stop" }).click();
    await route.fulfill({ status: 503 });
  });
  await page.goto("/");
  await page.locator("#text").fill("Wish");
  await page.locator(".audio").click();
  await expect(page.locator(".audio")).toHaveText("Read aloud");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("Azure limit follows the draft and the opened wish", async ({ page }) => {
  let prompts = 0;
  page.on("dialog", dialog => {
    prompts++;
    return dialog.dismiss();
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [],
        speak: (u: SpeechSynthesisUtterance) => document.body.dataset.spoken = u.text,
        cancel: () => {},
      },
    });
  });
  await page.goto("/");
  const field = page.locator("#text");
  const notice = page.locator("#voice-limit");
  const wish = "a".repeat(501);
  await field.fill(wish);
  await expect(notice).toContainText("500-character limit");
  await page.locator(".audio").click();
  await expect(page.locator("body")).toHaveAttribute("data-spoken", wish);
  expect(prompts).toBe(0);
  await field.fill(wish.slice(1));
  await expect(notice).toBeHidden();
  await page.locator(".audio").click();
  expect(prompts).toBe(1);
  await field.fill(wish);
  await page.locator("#password").fill("secret");
  await page.locator("#password").press("Enter");
  const code = await page.locator(".output").innerText();
  await page.reload();
  await page.getByText("Open a wish", { exact: true }).click();
  await field.fill(code);
  await page.locator("#password").fill("secret");
  await page.locator("#password").press("Enter");
  await expect(notice).toContainText("500-character limit");
  await page.getByText("FI", { exact: true }).click();
  await expect(notice).toContainText("500 merkin");
});
