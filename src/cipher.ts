const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const letters = "abcdefghijklmnopqrstuvwxyzåäö";
const plain = letters + " !";
const extra = Array.from(
  letters.toUpperCase() +
    "0123456789\n\r\t" +
    Array.from({ length: 94 }, (_, i) => String.fromCharCode(i + 33))
      .filter((c) => !/[a-zA-Z0-9!]/.test(c))
      .join("") +
    "…–—’‘“”«»€°♥",
);
const escape = 31;
const encoder = new TextEncoder();
const version = "1";
export const clean = (s: string) =>
  s
    .replace(/[a-z]/g, (c) => c.toUpperCase())
    .replace(/[\s-]/g, "")
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1");
export const group = (s: string) =>
  clean(s)
    .match(/.{1,5}/g)
    ?.join(" ") ?? "";

function encode(message: string) {
  const values: number[] = [];
  for (const c of message.normalize()) {
    const n = plain.indexOf(c);
    if (n >= 0) values.push(n);
    else {
      const i = extra.indexOf(c);
      if (i < 0) throw Error("unsupported");
      // Reserve the last three escape slots for pages of 32 symbols.
      if (i < 29) values.push(escape, i);
      else values.push(escape, 29 + ((i - 29) >> 5), (i - 29) & 31);
    }
  }
  return values;
}

function decode(values: number[]) {
  let text = "";
  for (let i = 0; i < values.length; i++) {
    if (values[i] !== escape) text += plain[values[i]];
    else {
      const page = values[++i];
      const c = extra[page < 29 ? page : 29 + (page - 29) * 32 + values[++i]];
      if (!c) throw Error("invalid");
      text += c;
    }
  }
  return text;
}

export const estimateCodeLength = (message: string) =>
  encode(message).length + 6;

async function derive(password: string, header: string) {
  if (!password.trim()) throw Error("empty");
  const api = crypto.subtle;
  if (!api) throw Error("unavailable");
  const key = await api.importKey(
    "raw",
    encoder.encode(password.normalize()),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return api.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: 100000,
      salt: encoder.encode("elf:" + header),
    },
    key,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    false,
    ["sign"],
  );
}
async function digest(key: CryptoKey, data: string) {
  return new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(data)),
  );
}

async function check(key: CryptoKey, code: string) {
  const bytes = await digest(key, "check:" + code);
  return Array.from(bytes.slice(0, 3), (v) => alphabet[v & 31]).join("");
}

// Elf Cipher v1 is a card puzzle. Short salts repeat and the 15-bit check can collide.
async function transform(values: number[], key: CryptoKey, reverse: boolean) {
  let feedback = 0;
  for (let i = 0; i < values.length; i += 32) {
    const shifts = await digest(key, "shift:" + i);
    for (let j = 0; j < 32 && i + j < values.length; j++) {
      const input = values[i + j];
      const delta = shifts[j] + feedback;
      values[i + j] = (input + (reverse ? -delta : delta)) & 31;
      feedback = reverse ? input : values[i + j];
    }
  }
  return values;
}

export async function encrypt(message: string, password: string) {
  if (!message.trim()) throw Error("empty");
  const values = encode(message);
  const header =
    version +
    Array.from(
      crypto.getRandomValues(new Uint8Array(2)),
      (n) => alphabet[n & 31],
    ).join("");
  const key = await derive(password, header);
  const body = await transform(values, key, false);
  const code = header + body.map((i) => alphabet[i]).join("");
  return code + (await check(key, code));
}

export async function decrypt(input: string, password: string) {
  const code = clean(input);
  if (
    code.length < 7 ||
    !code.startsWith(version) ||
    [...code].some((c) => !alphabet.includes(c))
  )
    throw Error("invalid");
  const key = await derive(password, code.slice(0, 3));
  if ((await check(key, code.slice(0, -3))) !== code.slice(-3))
    throw Error("invalid");
  return decode(
    await transform(
      [...code.slice(3, -3)].map((c) => alphabet.indexOf(c)),
      key,
      true,
    ),
  );
}
