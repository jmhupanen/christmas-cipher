import { afterEach, expect, test, vi } from "vitest";
import worker from "../worker/index";

const origins = ["https://jmhupanen.github.io", "https://juho.page", "https://www.juho.page"];
const origin = origins[0];
const env = {
  ALLOWED_ORIGINS: origins.join(","),
  AZURE_REGION: "westeurope",
  AZURE_SPEECH_KEY: "test-key",
  SPEECH_LIMIT: { limit: async () => ({ success: true }) },
};
function request(body: unknown, from = origin) {
  return new Request("https://worker.example.org/speech", {
    method: "POST",
    headers: { Origin: from, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
afterEach(() => vi.unstubAllGlobals());

test.each([["fi", "fi-FI-SelmaNeural"], ["en", "en-US-JennyNeural"]])(
  "returns audio and escapes SSML for %s", async (lang, voice) => {
    const azure = vi.fn(async (_url: string, _options: RequestInit) => new Response("audio"));
    vi.stubGlobal("fetch", azure);
    const response = await worker.fetch(request({ lang, text: "A & <B>" }), env);
    expect(response.headers.get("access-control-allow-origin")).toBe(origin);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toBe("audio");
    const [url, options] = azure.mock.calls[0];
    expect(url).toBe("https://westeurope.tts.speech.microsoft.com/cognitiveservices/v1");
    expect(options.redirect).toBe("manual");
    expect(options.body).toContain(voice);
    expect(options.body).toContain("A &amp; &lt;B&gt;");
  },
);
test("rejects foreign origins, bad input and excess traffic before Azure", async () => {
  const azure = vi.fn();
  vi.stubGlobal("fetch", azure);
  const input = { lang: "fi", text: "Joulu" };
  expect((await worker.fetch(request(input, "https://other.example"), env)).status).toBe(403);
  for (const text of ["", "a".repeat(501), 123])
    expect((await worker.fetch(request({ ...input, text }), env)).status).toBe(400);
  expect((await worker.fetch(request({ ...input, text: "x".repeat(5000) }), env)).status).toBe(413);
  expect((await worker.fetch(request(input), {
    ...env, SPEECH_LIMIT: { limit: async () => ({ success: false }) },
  })).status).toBe(429);
  expect(azure).not.toHaveBeenCalled();
});

test.each(origins)("allows preflight and POST from %s", async (from) => {
  const post = request({ lang: "fi", text: "Joulu" }, from);
  const preflight = new Request(post.url, { method: "OPTIONS", headers: { Origin: from } });
  vi.stubGlobal("fetch", async () => new Response("audio"));
  for (const req of [preflight, post]) {
    const response = await worker.fetch(req, env);
    expect(response.status).toBe(req.method === "OPTIONS" ? 204 : 200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(from);
    expect(response.headers.get("Vary")).toBe("Origin");
  }
});

test.each(["http://juho.page", "https://other.juho.page", "https://juho.page.example"])(
  "rejects unlisted origin %s", async (from) => {
    const response = await worker.fetch(request({}, from), env);
    expect(response.status).toBe(403);
    expect(response.headers.has("Access-Control-Allow-Origin")).toBe(false);
  },
);

test("rejects Azure redirects without forwarding the key", async () => {
  const azure = vi.fn(async () => Response.redirect("https://other.example/"));
  vi.stubGlobal("fetch", azure);
  const response = await worker.fetch(request({ lang: "fi", text: "Joulu" }), env);
  expect(response.status).toBe(502);
  expect(response.headers.has("location")).toBe(false);
  expect(azure).toHaveBeenCalledTimes(1);
});
