import { test, expect } from "vitest";
import { encrypt, decrypt, group, estimateCodeLength } from "./cipher";

test("v1 handwritten card remains readable", async () => {
  expect(await decrypt("i7Qty-aEXEm fgS8h6dJmp", "kuusi")).toBe(
    "Hyvää joulua!",
  );
});
test.each([
  "a",
  "Hyvää joulua!",
  "Merry Christmas, Åsa!\n“ÄÖÅ” 2026…",
  "a\u0308 o\u0308 A\u030a",
  "Ho ho ho! ".repeat(130),
  Array.from({ length: 95 }, (_, i) => String.fromCharCode(i + 32)).join(""),
])("round trip %#", async (message) => {
  const code = await encrypt(message, " Tähti ");
  expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]+$/);
  expect(code.length).toBe(estimateCodeLength(message));
  expect(await decrypt(group(code).toLowerCase(), " Ta\u0308hti ")).toBe(
    message.normalize(),
  );
});
test("input errors and bad checks", async () => {
  await expect(encrypt("  ", "a")).rejects.toThrow("empty");
  await expect(encrypt("A", " ")).rejects.toThrow("empty");
  await expect(encrypt("🎁", "a")).rejects.toThrow("unsupported");
  for (const code of ["1", "2ABCDEFG", "1ÜAAAAA", "17QTYAEXEMFGS8H6DJMQ"])
    await expect(decrypt(code, "kuusi")).rejects.toThrow("invalid");
  await expect(decrypt("17QTYAEXEMFGS8H6DJMP", "wrong")).rejects.toThrow(
    "invalid",
  );
});
