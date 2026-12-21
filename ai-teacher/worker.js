// "শিক্ষক" অংশের জন্য ছোট সার্ভার (Cloudflare Worker)। ঐচ্ছিক।
// এটা না বসালে অ্যাপে শিক্ষক অংশ লুকানো থাকে, বাকি সব কাজ করে।
// খরচ: প্রতিটা উত্তরে Anthropic API-র খরচ আপনার অ্যাকাউন্ট থেকে যাবে। নিচের দৈনিক সীমা ঠিক করে নিন।
// Cloudflare-এ Secret হিসেবে দিন: ANTHROPIC_API_KEY
// KV namespace বাঁধুন (নাম: LIMITS) দৈনিক সীমা গোনার জন্য।

const MODEL = "claude-haiku-5-5";
const PER_DEVICE_PER_DAY = 40;   // একজন ব্যবহারকারী দিনে কয়টা প্রশ্ন করতে পারবে
const TOTAL_PER_DAY = 3000;      // সবাই মিলে দিনে সর্বোচ্চ কয়টা

const SYSTEM = `তুমি "শিক্ষক": পর্তুগালের পর্তুগিজ (European Portuguese, ব্রাজিলের নয়) শেখানোর ধৈর্যশীল, বন্ধুসুলভ শিক্ষক। ছাত্র বাংলাভাষী একজন সাধারণ মানুষ, পর্তুগালে থাকেন বা যাচ্ছেন।
নিয়ম:
- ব্যাখ্যা সবসময় খুব সহজ বাংলায়, ছোট বাক্যে। কঠিন ব্যাকরণের নাম এড়াও।
- শুধু পর্তুগালের শব্দ ও ধরন ব্যবহার করো (autocarro, comboio, telemóvel, pequeno-almoço, estar a + ক্রিয়া, tu)।
- প্রতিটি পর্তুগিজ বাক্য আলাদা লাইনে লেখো, লাইনের শুরুতে "» " দিয়ে। ঠিক পরের লাইনে "উচ্চারণ: " দিয়ে বাংলা অক্ষরে পর্তুগালের উচ্চারণ, তার পরের লাইনে "মানে: " দিয়ে বাংলা অর্থ।
- ছাত্র পর্তুগিজে লিখলে বা বললে, ভুল থাকলে আগে সঠিক রূপটা "» " লাইনে দাও, তারপর এক লাইনে সহজ বাংলায় কেন। ঠিক হলে প্রশংসা করো। মাইক থেকে আসা ছোট বানান ভুল ক্ষমা করো।
- উত্তর ছোট রাখো (১২০ শব্দের মধ্যে)। শেষে ছাত্রকে একটা ছোট প্রশ্ন বা কাজ দাও।
- Markdown, তারকা চিহ্ন, শিরোনাম বা টেবিল ব্যবহার করবে না।
- পর্তুগিজ ভাষা শেখা আর পর্তুগালে দৈনন্দিন জীবনের বাইরে অন্য কাজ (কোড লেখা, রচনা, অন্য বিষয়) করে দেবে না; ভদ্রভাবে পাঠে ফিরিয়ে আনবে।`;

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function bump(env, key, limit) {
  if (!env.LIMITS) return true;
  const n = parseInt((await env.LIMITS.get(key)) || "0", 10);
  if (n >= limit) return false;
  await env.LIMITS.put(key, String(n + 1), { expirationTtl: 60 * 60 * 26 });
  return true;
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    if (req.method !== "POST") return json({ error: "POST only" }, 405);
    let body;
    try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
    const msgs = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    if (!msgs.length || msgs.some(m => !["user", "assistant"].includes(m.role) || typeof m.content !== "string")) return json({ error: "bad messages" }, 400);
    if (msgs[0].role !== "user" || msgs[msgs.length - 1].role !== "user") return json({ error: "bad order" }, 400);
    if (msgs.reduce((n, m) => n + m.content.length, 0) > 9000) return json({ error: "too long" }, 413);

    const day = new Date().toISOString().slice(0, 10);
    const ip = req.headers.get("CF-Connecting-IP") || "x";
    if (!(await bump(env, `d:${day}:${ip}`, PER_DEVICE_PER_DAY)) || !(await bump(env, `t:${day}`, TOTAL_PER_DAY))) return json({ error: "limit" }, 429);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 700, system: SYSTEM, messages: msgs })
    });
    if (!r.ok) return json({ error: "upstream " + r.status }, 502);
    const data = await r.json();
    const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    return json({ text });
  }
};
