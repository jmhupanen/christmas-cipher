import { AZURE_CHARACTER_LIMIT } from "../speechLimit";
import { ElfSpeech, cloudEnabled } from "./speech";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/fraunces/latin-700.css";
import "@fontsource/nunito/latin-600.css";
import "@fontsource/nunito/latin-800.css";
import { encrypt, decrypt, group, estimateCodeLength } from "./cipher";
import { Elf } from "./Elf";
import { Scene } from "./Scene";
import "./style.css";

const en = {
  title: "Christmas Cipher",
  subtitle: "Turn a Christmas wish into a secret code for someone special.",
  write: "Write a wish",
  open: "Open a wish",
  message: "Your Christmas wish",
  code: "Secret code",
  placeholder: "May your Christmas be filled with…",
  enter: "Enter the code from your card…",
  pass: "Password",
  choose: "Choose a password",
  unlock: "Enter the shared password",
  show: "Show password",
  hide: "Hide password",
  read: "Read aloud",
  stop: "Stop",
  seal: "Seal my wish",
  reveal: "Open my wish",
  symbols: "code symbols",
  copy: "Copy code",
  copied: "Copied!",
  manual: "Select the code to copy it manually.",
  sealed: "Your wish is sealed!",
  opened: "A wish for you!",
  edit: "Edit wish",
  again: "Open another",
  reset: "Start over",
  hint: "Write this code on the card. Share the password separately.",
  empty: "Please fill in both fields.",
  invalid: "Check the password and the code on the card.",
  unsupported:
    "Use Finnish or English letters, numbers and punctuation. Remove emoji and other symbols.",
  unavailable: "Open the app over HTTPS or localhost to use the cipher.",
  speech:
    "No matching voice is available. Check your device’s speech settings.",
  voiceTitle: "Choose a voice",
  consent: "The elf voice sends your wish as plain text and your language via Cloudflare to Microsoft Azure. Your password stays on this device. Your device’s voice may also use an online service.",
  azureVoice: "Use Azure elf voice",
  deviceVoice: "Use device voice",
  cloud: "The optional Azure voice sends your wish via Cloudflare to Microsoft.",
  voiceLimit: `This wish exceeds the ${AZURE_CHARACTER_LIMIT}-character limit for Azure. Read aloud will use your device’s voice.`,
  privacy: "Your device may use an online voice.",
  motion: "Animations",
  note: "A playful cipher for Christmas cards. Keep sensitive information out.",
  hello: "I can read your wish aloud!",
  ready: "Let’s unwrap a secret!",
  success: "Special delivery!",
  oops: "Let’s try again!",
  busy: "Just a moment…",
};
const fi: typeof en = {
  title: "Joulusalakirjoitus",
  subtitle: "Muuta jouluntoivotus salaviestiksi tärkeälle ihmiselle.",
  write: "Kirjoita toivotus",
  open: "Avaa toivotus",
  message: "Jouluntoivotuksesi",
  code: "Salakoodi",
  placeholder: "Toivotan sinulle tänä jouluna…",
  enter: "Kirjoita kortin koodi tähän…",
  pass: "Salasana",
  choose: "Valitse salasana",
  unlock: "Kirjoita yhteinen salasana",
  show: "Näytä salasana",
  hide: "Piilota salasana",
  read: "Lue ääneen",
  stop: "Pysäytä",
  seal: "Sinetöi toivotus",
  reveal: "Avaa toivotus",
  symbols: "koodimerkkiä",
  copy: "Kopioi koodi",
  copied: "Kopioitu!",
  manual: "Valitse ja kopioi koodi käsin.",
  sealed: "Toivotuksesi on sinetöity!",
  opened: "Toivotus sinulle!",
  edit: "Muokkaa",
  again: "Avaa toinen",
  reset: "Aloita alusta",
  hint: "Kirjoita tämä koodi korttiin. Kerro salasana erikseen.",
  empty: "Täytä molemmat kentät.",
  invalid: "Tarkista salasana ja kortin koodi.",
  unsupported:
    "Käytä suomen tai englannin kirjaimia, numeroita ja välimerkkejä. Poista emojit ja muut erikoismerkit.",
  unavailable: "Käytä HTTPS-yhteyttä tai localhost-osoitetta.",
  speech: "Sopivaa ääntä ei löytynyt. Tarkista laitteen puheasetukset.",
  voiceTitle: "Valitse ääni",
  consent: "Jos valitset tontun äänen, toivotuksesi lähetetään selväkielisenä kielivalintasi kanssa Cloudflaren kautta Microsoft Azurelle. Salasana pysyy laitteellasi. Myös laitteen ääni voi käyttää verkkopalvelua.",
  azureVoice: "Käytä Azuren tonttuääntä",
  deviceVoice: "Käytä laitteen ääntä",
  cloud: "Valinnainen Azure-ääni lähettää toivotuksesi Cloudflaren kautta Microsoftille.",
  voiceLimit: `Toivotus ylittää Azuren ${AZURE_CHARACTER_LIMIT} merkin rajan. Ääneen lukemiseen käytetään laitteen ääntä.`,
  privacy: "Laitteen puhetoiminto voi käyttää verkkopalvelua.",
  motion: "Animaatiot",
  note: "Leikkimielinen salakirjoitus joulukortteihin. Älä käytä arkaluonteisille tiedoille.",
  hello: "Voin lukea toivotuksesi ääneen!",
  ready: "Avataan salaviesti!",
  success: "Joulupostia!",
  oops: "Yritetään uudelleen!",
  busy: "Pieni hetki…",
};

const icons = {
  pen: "M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4M3 21h18",
  mail: "M3 6h18v13H3zM3 7l9 7 9-7",
  sound: "M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14",
  stop: "M5 5h14v14H5z",
  eye: "M2 12Q12 -3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2",
  copy: "M8 8h12v13H8zM15 5V3H4v13h1",
  snow: "M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}
function pref(key: string, fallback: string) {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

function App() {
  const [lang, setLang] = useState(() =>
    pref("lang", navigator.language.startsWith("fi") ? "fi" : "en"),
  );
  const [motion, setMotion] = useState(
    () =>
      pref(
        "motion",
        matchMedia("(prefers-reduced-motion: reduce)").matches ? "off" : "on",
      ) === "on",
  );
  const t = lang === "fi" ? fi : en;
  const [write, setWrite] = useState(true);
  const [draft, setDraft] = useState("");
  const [code, setCode] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [result, setResult] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof en>();
  const [speaking, setSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speech] = useState(() => new ElfSpeech());
  const [loading, setLoading] = useState(false);
  const voiceDialog = useRef<HTMLDialogElement>(null);
  const output = useRef<HTMLHeadingElement>(null);
  const message = write ? draft : result;
  let length = 0,
    unsupported = false;
  if (draft && write)
    try {
      length = estimateCodeLength(draft);
    } catch {
      unsupported = true;
    }
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
  }, [lang, t]);
  useEffect(() => {
    if (result) output.current?.focus();
  }, [result]);
  useEffect(() => {
    window.speechSynthesis?.getVoices();
    window.addEventListener("pagehide", resetSpeech);
    return () => {
      window.removeEventListener("pagehide", resetSpeech);
      speech.clear();
    };
  }, [speech]);
  function resetSpeech() {
    voiceDialog.current?.close();
    speech.clear();
    setLoading(false);
    setSpeaking(false);
  }
  function speak() {
    if (speaking || loading) {
      speech.stop();
      setLoading(false);
      setSpeaking(false);
      return;
    }
    readWish();
  }
  function readWish(voice?: "azure" | "device") {
    voiceDialog.current?.close();
    setError(undefined);
    void speech.read(message, lang, voice, (state) => {
      if (state === "consent") return voiceDialog.current?.showModal();
      setLoading(state === "loading");
      setSpeaking(state === "playing");
      if (state === "error") setError("speech");
    });
  }
  function clear() {
    resetSpeech();
    setError(undefined);
    setCopied(false);
    setShow(false);
    setResult("");
    setPass("");
  }
  async function submit() {
    if (busy) return;
    resetSpeech();
    setError(undefined);
    setBusy(true);
    try {
      if (!(write ? draft : code).trim() || !pass.trim()) throw Error("empty");
      setResult(
        write ? group(await encrypt(draft, pass)) : await decrypt(code, pass),
      );
      setPass("");
      setShow(false);
    } catch (e) {
      const key = (e as Error).message;
      setError(
        key === "empty" || key === "unsupported" || key === "unavailable"
          ? key
          : "invalid",
      );
    } finally {
      setBusy(false);
    }
  }
  const overLimit = cloudEnabled && message.length > AZURE_CHARACTER_LIMIT;
  const voiceNotice = (
    <div id="voice-limit" role="status" className="voice-limit">
      {overLimit && t.voiceLimit}
    </div>
  );
  const audio = (
    <button
      type="button"
      className="audio"
      aria-describedby={overLimit ? "voice-limit" : undefined}
      title={cloudEnabled && !overLimit ? t.cloud : t.privacy}
      disabled={!message.trim() || busy || unsupported}
      onClick={speak}
    >
      <Icon name={speaking || loading ? "stop" : "sound"} />
      {speaking || loading ? t.stop : t.read}
    </button>
  );
  const warning = unsupported ? "unsupported" : error;
  return (
    <div className={"app " + (motion ? "" : "still")}>
      <Scene />
      <header>
        <div className="controls">
          <button
            title={t.motion}
            aria-label={t.motion}
            aria-pressed={motion}
            onClick={() => {
              save("motion", motion ? "off" : "on");
              setMotion(!motion);
            }}
          >
            <Icon name="snow" />
          </button>
          {["en", "fi"].map((l) => (
            <button
              key={l}
              aria-pressed={lang === l}
              onClick={() => {
                resetSpeech();
                setLang(l);
                save("lang", l);
                setError(undefined);
              }}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <h1>{t.title}</h1>
        <p>{t.subtitle}</p>
      </header>
      <main>
        <section className="paper">
          <div className="inside">
            <nav>
              {[true, false].map((w) => (
                <button
                  key={String(w)}
                  disabled={busy}
                  aria-pressed={write === w}
                  onClick={() => {
                    if (write !== w) {
                      clear();
                      setWrite(w);
                    }
                  }}
                >
                  <Icon name={w ? "pen" : "mail"} />
                  {w ? t.write : t.open}
                </button>
              ))}
            </nav>
            {!result ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
              >
                <div className="row">
                  <label htmlFor="text">{write ? t.message : t.code}</label>
                  {write && audio}
                </div>
                <textarea
                  id="text"
                  className={write ? "" : "mono"}
                  value={write ? draft : code}
                  disabled={busy}
                  placeholder={write ? t.placeholder : t.enter}
                  spellCheck={write}
                  autoCapitalize={write ? "sentences" : "characters"}
                  onChange={(e) => {
                    resetSpeech();
                    setError(undefined);
                    (write ? setDraft : setCode)(e.target.value);
                  }}
                />
                <div className="count" aria-live="polite">
                  {write && !unsupported && (
                    <>
                      {length} {t.symbols}
                    </>
                  )}
                </div>
                {write && voiceNotice}
                <label htmlFor="password">{t.pass}</label>
                <div className="password">
                  <Icon name="lock" />
                  <input
                    id="password"
                    autoComplete="off"
                    disabled={busy}
                    type={show ? "text" : "password"}
                    placeholder={write ? t.choose : t.unlock}
                    value={pass}
                    onChange={(e) => {
                      setPass(e.target.value);
                      setError(undefined);
                    }}
                  />
                  <button
                    type="button"
                    aria-label={show ? t.hide : t.show}
                    aria-pressed={show}
                    onClick={() => setShow(!show)}
                  >
                    <Icon name="eye" />
                  </button>
                </div>
                <button className="primary" disabled={busy || unsupported}>
                  <Icon name={write ? "mail" : "lock"} />
                  {busy ? t.busy : write ? t.seal : t.reveal}
                </button>
              </form>
            ) : (
              <div className="result">
                <h2 tabIndex={-1} ref={output}>
                  {write ? t.sealed : t.opened}
                </h2>
                <div className={write ? "mono output" : "output"}>{result}</div>
                {write ? (
                  <>
                    <p>{t.hint}</p>
                    <button
                      className="primary"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(result);
                          setCopied(true);
                        } catch {
                          setError("manual");
                        }
                      }}
                    >
                      <Icon name="copy" />
                      {copied ? t.copied : t.copy}
                    </button>
                  </>
                ) : (
                  <>
                    {audio}
                    {voiceNotice}
                  </>
                )}
                <div className="actions">
                  {write && <button onClick={clear}>{t.edit}</button>}
                  <button
                    onClick={() => {
                      clear();
                      if (write) setDraft("");
                      else setCode("");
                    }}
                  >
                    {write ? t.reset : t.again}
                  </button>
                </div>
              </div>
            )}
            {warning && <p role="alert">{t[warning]}</p>}
          </div>
        </section>
        <aside>
          <div className="bubble">
            {warning ? t.oops : result ? t.success : write ? t.hello : t.ready}
          </div>
          <Elf
            speaking={speaking}
            pose={
              warning ? "oops" : result ? (write ? "sealed" : "opened") : ""
            }
          />
        </aside>
      </main>
      <dialog
        className="voice-dialog"
        ref={voiceDialog}
        aria-labelledby="voice-title"
        aria-describedby="voice-description"
        onCancel={(event) => {
          event.preventDefault();
          readWish("device");
        }}
      >
        <h2 id="voice-title">{t.voiceTitle}</h2>
        <p id="voice-description">{t.consent}</p>
        <button onClick={() => readWish("device")}>
          <Icon name="sound" />
          {t.deviceVoice}
        </button>
        <button className="primary" onClick={() => readWish("azure")}>
          {t.azureVoice}
        </button>
      </dialog>
      <footer>
        {t.note} {cloudEnabled && t.cloud} {t.privacy}
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
