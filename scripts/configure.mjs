// app.config.json থেকে প্যাকেজ নাম, অ্যাপের নাম, ভার্সন আর AdMob আইডি Android প্রজেক্টে বসায়।
// প্রতিবার বিল্ডের আগে নিজে থেকে চলে (GitHub Actions)। হাতে চালাতে: node scripts/configure.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "app.config.json"), "utf8"));
const A = p => path.join(root, "android", p);
const xml = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "\\'");

if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(cfg.appId) || cfg.appId.startsWith("com.example")) {
  throw new Error("app.config.json-এ সঠিক appId দিন (যেমন com.yourname.portugueseshikhi)। com.example দিয়ে Play Store নেয় না।");
}

// build.gradle: applicationId, versionCode, versionName
let g = fs.readFileSync(A("app/build.gradle"), "utf8");
g = g.replace(/applicationId\s+"[^"]*"/, `applicationId "${cfg.appId}"`)
     .replace(/versionCode\s+\d+/, `versionCode ${parseInt(cfg.versionCode, 10)}`)
     .replace(/versionName\s+"[^"]*"/, `versionName "${cfg.versionName}"`);
fs.writeFileSync(A("app/build.gradle"), g);

// strings.xml: নাম আর AdMob App ID
let s = fs.readFileSync(A("app/src/main/res/values/strings.xml"), "utf8");
s = s.replace(/<string name="app_name">[^<]*<\/string>/, `<string name="app_name">${xml(cfg.appName)}</string>`)
     .replace(/<string name="title_activity_main">[^<]*<\/string>/, `<string name="title_activity_main">${xml(cfg.appName)}</string>`)
     .replace(/<string name="package_name">[^<]*<\/string>/, `<string name="package_name">${cfg.appId}</string>`)
     .replace(/<string name="custom_url_scheme">[^<]*<\/string>/, `<string name="custom_url_scheme">${cfg.appId}</string>`);
if (s.includes('name="admob_app_id"')) s = s.replace(/<string name="admob_app_id">[^<]*<\/string>/, `<string name="admob_app_id">${cfg.admob.appId}</string>`);
else s = s.replace("</resources>", `    <string name="admob_app_id">${cfg.admob.appId}</string>\n</resources>`);
fs.writeFileSync(A("app/src/main/res/values/strings.xml"), s);

// AndroidManifest: AdMob meta-data
let m = fs.readFileSync(A("app/src/main/AndroidManifest.xml"), "utf8");
if (!m.includes("com.google.android.gms.ads.APPLICATION_ID")) {
  m = m.replace(/(<application[^>]*>)/, `$1\n        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="@string/admob_app_id" />`);
}
fs.writeFileSync(A("app/src/main/AndroidManifest.xml"), m);

// ওয়েব অংশের জন্য config.js
const web = {
  appId: cfg.appId, versionName: cfg.versionName,
  admob: { banner: cfg.admob.banner, interstitial: cfg.admob.interstitial, every: cfg.admob.interstitialEveryMinutes || 4,
           testing: cfg.admob.appId.startsWith("ca-app-pub-3940256099942544") || cfg.admob.testMode === true },
  aiTeacherUrl: cfg.aiTeacherUrl || "", privacyUrl: cfg.privacyUrl || "", contactEmail: cfg.contactEmail || ""
};
fs.writeFileSync(path.join(root, "www/config.js"), "window.APP_CONFIG=" + JSON.stringify(web, null, 1) + ";\n");
if (!fs.existsSync(path.join(root, "www/audio/index.js"))) fs.writeFileSync(path.join(root, "www/audio/index.js"), "window.AUDIO={};\n");

console.log(`ঠিক আছে: ${cfg.appId} · ভার্সন ${cfg.versionName} (${cfg.versionCode})${web.admob.testing ? " · বিজ্ঞাপন টেস্ট মোডে (testMode)" : " · আসল বিজ্ঞাপন চালু"}`);
