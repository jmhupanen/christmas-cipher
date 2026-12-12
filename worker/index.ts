import { AZURE_CHARACTER_LIMIT } from "../speechLimit";

interface Env {
  ALLOWED_ORIGINS: string;
  AZURE_REGION: string;
  AZURE_SPEECH_KEY: string;
  SPEECH_LIMIT: { limit(input: { key: string }): Promise<{ success: boolean }> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const allowed = env.ALLOWED_ORIGINS?.split(",").map((value) => value.trim());
    if (!origin || !allowed?.includes(origin))
      return new Response(null, { status: 403 });

    const headers = new Headers({
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      Vary: "Origin",
    });
    const empty = (status: number) => new Response(null, { status, headers });
    if (new URL(request.url).pathname !== "/speech") return empty(404);
    if (request.method === "OPTIONS") return empty(204);
    if (request.method !== "POST") return empty(405);
    if (request.headers.get("Content-Type") !== "application/json") return empty(415);
    if (!env.AZURE_SPEECH_KEY || !env.AZURE_REGION || !/^[a-z0-9]+$/.test(env.AZURE_REGION))
      return empty(503);

    const reader = request.body?.getReader();
    if (!reader) return empty(400);
    const bytes = new Uint8Array(4096);
    let offset = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (offset + value.length > bytes.length) {
        void reader.cancel();
        return empty(413);
      }
      bytes.set(value, offset);
      offset += value.length;
    }
    let input;
    try {
      input = JSON.parse(new TextDecoder().decode(bytes.subarray(0, offset)));
    } catch {
      return empty(400);
    }
    const { text, lang } = input ?? {};
    if (typeof text !== "string" || !text.trim() || text.length > AZURE_CHARACTER_LIMIT ||
        (lang !== "en" && lang !== "fi")) return empty(400);

    const key = request.headers.get("CF-Connecting-IP") ?? "local";
    if (!(await env.SPEECH_LIMIT.limit({ key })).success) return empty(429);

    const voice = lang === "fi" ? "fi-FI-SelmaNeural" : "en-US-JennyNeural";
    const safe = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const body = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}"><prosody pitch="+10%" rate="-5%">${safe}</prosody></voice></speak>`;
    try {
      const response = await fetch(
        `https://${env.AZURE_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,
        {
          method: "POST",
          // Do not forward the speech key on redirects. Non-2xx responses fail below.
          redirect: "manual",
          headers: {
            "Ocp-Apim-Subscription-Key": env.AZURE_SPEECH_KEY,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
            "User-Agent": "ChristmasCipher",
          },
          body,
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!response.ok || !response.body) return empty(502);
      headers.set("Content-Type", "audio/mpeg");
      return new Response(response.body, { headers });
    } catch {
      return empty(502);
    }
  },
};
