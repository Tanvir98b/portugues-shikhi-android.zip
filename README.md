# পর্তুগিজ শিখি · Android অ্যাপ

বাংলা থেকে পর্তুগালের পর্তুগিজ শেখার অ্যাপ। ধাপে ধাপে গাইড আলাদা ডকুমেন্টে দেওয়া আছে। এখানে শুধু কোন ফাইল কী কাজ করে তা লেখা।

| ফাইল / ফোল্ডার | কাজ |
|---|---|
| `app.config.json` | **শুধু এটাই বদলাবেন।** প্যাকেজ নাম, ভার্সন, AdMob আইডি, ElevenLabs ভয়েস আইডি, শিক্ষকের সার্ভার, গোপনীয়তা নীতির লিংক |
| `www/data.js` | সব পাঠ, শব্দ, উচ্চারণ, কথোপকথন। নতুন শব্দ যোগ করলে আবার বিল্ড দিলে নতুন অডিও নিজে থেকে তৈরি হবে |
| `www/app.js`, `www/index.html` | অ্যাপের চেহারা ও কাজ |
| `www/audio/` | ElevenLabs দিয়ে বানানো MP3 (প্রথম বিল্ডে তৈরি হয়) |
| `scripts/make-audio.mjs` | ElevenLabs থেকে অডিও বানায় |
| `scripts/configure.mjs` | `app.config.json`-এর সেটিং Android প্রজেক্টে বসায় |
| `.github/workflows/build-android.yml` | GitHub-এ অ্যাপ বিল্ড করে `.aab` (Play Store) আর `.apk` (ফোনে পরীক্ষা) বানায় |
| `docs/index.html` | গোপনীয়তা নীতি (GitHub Pages দিয়ে চালু করুন), ইমেইল বদলে নিন |
| `ai-teacher/worker.js` | ঐচ্ছিক AI শিক্ষকের সার্ভার (Cloudflare Worker) |
| `store/` | Play Store-এর আইকন (512×512) আর ফিচার গ্রাফিক (1024×500) |

## GitHub Secrets (Settings › Secrets and variables › Actions)

- `KEYSTORE_PASSWORD`: অ্যাপ সাইন করার পাসওয়ার্ড, নিজে বানিয়ে লিখে রাখুন (আবশ্যক)
- `ELEVENLABS_API_KEY`: ElevenLabs API key (আসল কণ্ঠের জন্য)
- `KEYSTORE_BASE64`: প্রথম বিল্ডের পর `SAVE-THIS-KEY` থেকে পাওয়া লেখা

## নিজের কম্পিউটারে চালাতে চাইলে (ঐচ্ছিক)

Node 24, Java 21 আর Android Studio লাগবে।

```
npm ci
ELEVENLABS_API_KEY=xxxx npm run audio
npm run sync
npx cap open android
```
