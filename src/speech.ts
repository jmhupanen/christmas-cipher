import { AZURE_CHARACTER_LIMIT } from "../speechLimit";

const endpoint = import.meta.env.VITE_SPEECH_URL;
export const cloudEnabled = Boolean(endpoint);

export class ElfSpeech {
  private cancel?: () => void;
  private context?: AudioContext;
  private cache?: { text: string; lang: string; audio: AudioBuffer };

  stop() {
    this.cancel?.();
    this.cancel = undefined;
  }

  clear() {
    this.stop();
    this.cache = undefined;
  }

  async read(
    text: string,
    lang: string,
    voice: "azure" | "device" | undefined,
    status: (state: "consent" | "loading" | "playing" | "idle" | "error") => void,
  ) {
    this.stop();
    const cached = this.cache?.text === text && this.cache.lang === lang
      ? this.cache.audio : undefined;
    if (voice !== "device" && endpoint && text.length <= AZURE_CHARACTER_LIMIT && window.AudioContext) {
      if (!cached && !voice) return status("consent");
      const controller = new AbortController();
      let source: AudioBufferSourceNode | undefined;
      const cancel = () => {
        controller.abort();
        if (source) {
          source.onended = null;
          source.stop();
          source.disconnect();
        }
      };
      this.cancel = cancel;
      status("loading");
      const timeout = setTimeout(() => controller.abort(), 12000);
      try {
        // Resume during the tap so mobile browsers allow delayed playback.
        const context = this.context ??= new AudioContext();
        await context.resume();
        controller.signal.throwIfAborted();
        let audio = cached;
        if (!audio) {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text, lang }),
            signal: controller.signal,
            credentials: "omit",
            redirect: "error",
            referrerPolicy: "no-referrer",
          });
          if (!response.ok) throw Error("Speech unavailable");
          audio = await context.decodeAudioData(await response.arrayBuffer());
          controller.signal.throwIfAborted();
          this.cache = { text, lang, audio };
        }
        source = context.createBufferSource();
        source.buffer = audio;
        source.connect(context.destination);
        source.onended = () => {
          if (this.cancel !== cancel) return;
          this.cancel = undefined;
          status("idle");
        };
        source.start();
        status("playing");
        return;
      } catch {
        if (this.cancel !== cancel) return;
        this.cancel = undefined;
        this.cache = undefined;
      } finally {
        clearTimeout(timeout);
      }
    }

    try {
      const synth = window.speechSynthesis;
      const voices = synth.getVoices();
      const matches = voices.filter(
        (v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang,
      );
      if (voices.length && !matches.length) return status("error");
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = matches.find((v) => v.localService) ?? matches[0] ?? null;
      utterance.lang = utterance.voice?.lang ?? (lang === "fi" ? "fi-FI" : "en-US");
      utterance.pitch = 1.23;
      utterance.rate = 0.95;
      this.cancel = () => {
        utterance.onend = utterance.onerror = null;
        synth.cancel();
      };
      utterance.onend = () => {
        this.cancel = undefined;
        status("idle");
      };
      utterance.onerror = () => {
        this.cancel = undefined;
        status("error");
      };
      status("playing");
      synth.speak(utterance);
    } catch {
      this.stop();
      status("error");
    }
  }
}
