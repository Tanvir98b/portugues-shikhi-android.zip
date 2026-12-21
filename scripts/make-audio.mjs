// ElevenLabs দিয়ে অ্যাপের সব পর্তুগিজ শব্দ ও বাক্যের অডিও (MP3) বানায়।
// চালানো: ELEVENLABS_API_KEY=xxxx node scripts/make-audio.mjs
// আগে বানানো ফাইল আবার বানায় না, তাই বারবার চালালে শুধু নতুন শব্দের ক্রেডিট খরচ হয়।
// ভয়েস আইডি app.config.json-এর "elevenlabs" অংশে দিন।
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "app.config.json"), "utf8"));
const el = cfg.elevenlabs || {};
const KEY = process.env.ELEVENLABS_API_KEY;
const dryRun = process.argv.includes("--count");

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "www/data.js"), "utf8"), ctx);

// অ্যাপের ভেতরের clean() আর এটা হুবহু এক হতে হবে
const clean = t => t.replace(/\.\.\.|…/g, "").replace(/\s\/\s/g, ", ").replace(/Sr\./g, "senhor").trim();
const fileFor = key => crypto.createHash("sha1").update(key).digest("hex").slice(0, 14) + ".mp3";

const jobs = new Map();
ctx.L.forEach(l => l.w.forEach(w => jobs.set("m|" + clean(w[0]), "m")));
ctx.D.forEach(d => d.l.forEach(x => { const v = x[0] === "A" ? "a" : "m"; jobs.set(v + "|" + clean(x[1]), v); }));

const chars = [...jobs.keys()].reduce((n, k) => n + k.length - 2, 0);
console.log(`মোট ${jobs.size}টি অডিও, প্রায় ${chars} অক্ষর (ElevenLabs ক্রেডিট)।`);
if (dryRun) process.exit(0);
if (!KEY) { console.error("ELEVENLABS_API_KEY দেওয়া হয়নি।"); process.exit(1); }

const voices = { m: el.voiceMain, a: el.voiceOther || el.voiceMain };
if (!voices.m) { console.error("app.config.json-এ elevenlabs.voiceMain (ভয়েস আইডি) দিন।"); process.exit(1); }

const outDir = path.join(root, "www/audio");
fs.mkdirSync(outDir, { recursive: true });
const index = {};
let made = 0, skipped = 0;

async function tts(text, voice) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`;
  for (let attempt = 1; attempt <= 5; attempt++) {
    const r = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({
        text,
        model_id: el.model || "eleven_multilingual_v2",
        voice_settings: { stability: el.stability ?? 0.55, similarity_boost: el.similarity ?? 0.8, style: 0, use_speaker_boost: true, speed: el.speed ?? 0.92 }
      })
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if (r.status === 429 || r.status >= 500) { await new Promise(s => setTimeout(s, 2000 * attempt)); continue; }
    throw new Error(`ElevenLabs ${r.status}: ${body.slice(0, 300)}`);
  }
  throw new Error("বারবার চেষ্টা করেও অডিও আসেনি।");
}

for (const [key, v] of jobs) {
  const file = fileFor(key);
  index[key] = file;
  const p = path.join(outDir, file);
  if (fs.existsSync(p) && fs.statSync(p).size > 500) { skipped++; continue; }
  const text = key.slice(2);
  fs.writeFileSync(p, await tts(text, voices[v]));
  made++;
  if (made % 20 === 0) console.log(`${made}টি বানানো হয়েছে…`);
}

fs.writeFileSync(path.join(outDir, "index.js"), "window.AUDIO=" + JSON.stringify(index) + ";\n");
console.log(`শেষ। নতুন ${made}টি, আগের ${skipped}টি।`);
