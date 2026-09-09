import fs from "fs";
import path from "path";

// Comprehensive word & suffix transformations from Bengali to Assamese
const WORD_REPLACEMENTS = [
  // Specific full words and technical terms
  [/\bবাংলা\b/g, "অসমীয়া"],
  [/\bপাসওয়ার্ড\b/g, "পাছৱৰ্ড"],
  [/\bপাসওয়ার্ড\b/g, "পাছৱৰ্ড"],
  [/\bব্যবহারকারী\b/g, "ব্যৱহাৰকাৰী"],
  [/\bব্যবহার\b/g, "ব্যৱহাৰ"],
  [/\bব্যবস্থা\b/g, "ব্যৱস্থা"],
  [/\bব্যবসায়\b/g, "ব্যৱসায়"],
  [/\bপ্রবেশ\b/g, "প্ৰৱেশ"],
  [/\bলগইন\b/g, "লগ-ইন"],
  [/\bলগআউট\b/g, "লগ-আউট"],
  [/\bসেটিংস\b/g, "ছেটিংছ"],
  [/\bসেটিংসগুলো\b/g, "ছেটিংছসমূহ"],
  [/\bবিজ্ঞপ্তি\b/g, "জাননী"],
  [/\bবিজ্ঞপ্তিগুলো\b/g, "জাননীসমূহ"],
  [/\bকার্যক্রম\b/g, "কাৰ্যকলাপ"],
  [/\bফিরে যান\b/g, "উভতি যাওক"],
  [/\bফিরে আসুন\b/g, "উভতি আহক"],
  [/\bনির্বাচন করুন\b/g, "বাছনি কৰক"],
  [/\bবাছুন\b/g, "বাছক"],
  [/\bমুছুন\b/g, "মচি পেলাওক"],
  [/\bমুছে ফেলুন\b/g, "মচি পেলাওক"],
  [/\bমুছে ফেলা হচ্ছে\b/g, "মচি থকা হৈছে"],
  [/\bতৈরি করুন\b/g, "সৃষ্টি কৰক"],
  [/\bযোগ করুন\b/g, "যোগ কৰক"],
  [/\bসংরক্ষণ করুন\b/g, "সংৰক্ষণ কৰক"],
  [/\bসংরক্ষণ হচ্ছে\b/g, "সংৰক্ষণ হৈ আছে"],
  [/\bসংরক্ষণ\b/g, "সংৰক্ষণ"],
  [/\bসম্পাদনা করুন\b/g, "সম্পাদনা কৰক"],
  [/\bসম্পাদনা\b/g, "সম্পাদনা"],
  [/\bনিশ্চিত করুন\b/g, "নিশ্চিত কৰক"],
  [/\bবাতিল করুন\b/g, "বাতিল কৰক"],
  [/\bবাতিল\b/g, "বাতিল"],
  [/\bবন্ধ করুন\b/g, "বন্ধ কৰক"],
  [/\bশুরু করুন\b/g, "আৰম্ভ কৰক"],
  [/\bচালিয়ে যান\b/g, "আগবাঢ়ক"],
  [/\bঅনুসন্ধান করুন\b/g, "সন্ধান কৰক"],
  [/\bঅনুসন্ধান\b/g, "সন্ধান"],
  [/\bখুঁজুন\b/g, "সন্ধান কৰক"],
  [/\bলোড হচ্ছে\b/g, "লোড হৈ আছে"],
  [/\bহচ্ছে\b/g, "হৈ আছে"],
  [/\bহয়েছে\b/g, "হৈছে"],
  [/\bহবে\b/g, "হ’ব"],
  [/\bকরুন\b/g, "কৰক"],
  [/\bকরবেন\b/g, "কৰিব"],
  [/\bকরবে\b/g, "কৰিব"],
  [/\bকরতে\b/g, "কৰিবলৈ"],
  [/\bকরেছেন\b/g, "কৰিছে"],
  [/\bকরছেন\b/g, "কৰি আছে"],
  [/\bকরব\b/g, "কৰিম"],
  [/\bকরুন…\b/g, "কৰক…"],
  [/\bদেখুন\b/g, "চাওক"],
  [/\bদিন\b/g, "দিয়ক"],
  [/\bনিন\b/g, "লওক"],
  [/\bএবং\b/g, "আৰু"],
  [/\bসব\b/g, "সকলো"],
  [/\bসকল\b/g, "সকলো"],
  [/\bশুধু\b/g, "কেৱল"],
  [/\bশুধুমাত্র\b/g, "কেৱলমাত্ৰ"],
  [/\bকোনো ফলাফল পাওয়া যায়নি\b/g, "কোনো ফলাফল পোৱা নগ’ল"],
  [/\bপাওয়া যায়নি\b/g, "পোৱা নগ’ল"],
  [/\bপাওয়া গেল না\b/g, "পোৱা নগ’ল"],
  [/\bসফলভাবে সংরক্ষণ হয়েছে\b/g, "সফলভাৱে সংৰক্ষণ হৈছে"],
  [/\bসফলভাবে\b/g, "সফলভাৱে"],
  [/\bসক্রিয়\b/g, "সক্ৰিয়"],
  [/\bনিষ্ক্রিয়\b/g, "নিষ্ক্ৰিয়"],
  [/\bঐচ্ছিক\b/g, "ঐচ্ছিক"],
  [/\bপ্রকল্প\b/g, "প্ৰকল্প"],
  [/\bপ্রকল্পগুলো\b/g, "প্ৰকল্পসমূহ"],
  [/\bপরবর্তী\b/g, "পৰৱৰ্তী"],
  [/\bপূর্ববর্তী\b/g, "পূৰ্বৱৰ্তী"],
  [/\bধারাবাহিকভাবে\b/g, "ধাৰাবাহিকভাৱে"],
  [/\bস্বাভাবিকভাবে\b/g, "স্বাভাৱিকভাৱে"],
  [/\bবিশেষভাবে\b/g, "বিশেষভাৱে"],
  [/\bভালো\b/g, "ভাল"],
  [/\bছোট\b/g, "সৰু"],
  [/\bবড়\b/g, "ডাঙৰ"],
  [/\bঅনেক\b/g, "বহুত"],
  [/\bকম\b/g, "কম"],
  [/\bবেশি\b/g, "বেছি"],
  [/\bকখনো\b/g, "কেতিয়াও"],
  [/\bএখন\b/g, "এতিয়া"],
  [/\bএখনই\b/g, "এতিয়াই"],
  [/\bপরে\b/g, "পিছত"],
  [/\bআজকে\b/g, "আজি"],
  [/\bআজ\b/g, "আজি"],
  [/\bগতকাল\b/g, "কালি"],
  [/\bআগামীকাল\b/g, "কাইলৈ"],
  [/\bটাকা\b/g, "টকা"],
  [/\bমাসিক\b/g, "মাহেকীয়া"],
  [/\bবার্ষিক\b/g, "বাৰ্ষিক"],
  [/\bবিনামূল্যে\b/g, "বিনামূলীয়া"],
  [/\bফ্রিতে\b/g, "বিনামূলীয়াকৈ"],
  [/\bফ্রি\b/g, "ফ্ৰী"],
  [/\bপ্রতি মাসে\b/g, "প্ৰতি মাহে"],
  [/\bপ্রতি\b/g, "প্ৰতি"],
  [/\bকপি হয়েছে!\b/g, "কপি হ’ল!"],
  [/\bকিছু ভুল হয়েছে। আবার চেষ্টা করুন।\b/g, "কিবা ভুল হ’ল। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।"],
  [/\bএই ঘরটি পূরণ করা আবশ্যক\b/g, "এই স্থান পূৰণ কৰা বাধ্যতামূলক"],
];

// Contextual post-processing to ensure all Bengali 'র' becomes Assamese 'ৰ'
function convertBnStringToAs(str) {
  if (typeof str !== "string") return str;
  let text = str;

  // Apply word-level replacements first
  for (const [pattern, replacement] of WORD_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }

  // Orthographic rule: Replace ALL remaining Bengali 'র' (U+09B0) with Assamese 'ৰ' (U+09F0)
  text = text.replace(/\u09B0/g, "\u09F0");

  return text;
}

function processObject(obj) {
  if (typeof obj === "string") {
    return convertBnStringToAs(obj);
  }
  if (Array.isArray(obj)) {
    return obj.map(processObject);
  }
  if (typeof obj === "object" && obj !== null) {
    const res = {};
    for (const [k, v] of Object.entries(obj)) {
      res[k] = processObject(v);
    }
    return res;
  }
  return obj;
}

function main() {
  const root = process.cwd();

  // 1. Web messages/as.json
  const webBnPath = path.join(root, "messages", "bn.json");
  const webAsPath = path.join(root, "messages", "as.json");
  if (fs.existsSync(webBnPath)) {
    console.log(`Processing ${webBnPath} -> ${webAsPath}...`);
    const webBn = JSON.parse(fs.readFileSync(webBnPath, "utf-8"));
    const webAs = processObject(webBn);

    // Specific overrides for Web App
    if (webAs.adminLanguages) {
      webAs.adminLanguages.title = "ভাষাসমূহ";
      webAs.adminLanguages.subtitle = "এপ্লিকেচনৰ ভাষাসমূহ পৰিচালনা কৰক। এটা ভাষা যোগ কৰিলে স্বয়ংক্ৰিয়ভাৱে অনুবাদ ফাইল প্ৰস্তুত হয়।";
      webAs.adminLanguages.addLanguage = "ভাষা যোগ কৰক";
    }
    if (webAs.nav) {
      webAs.nav.home = "হোম";
      webAs.nav.projects = "সকলো প্ৰকল্প";
      webAs.nav.activity = "কাৰ্যকলাপ";
      webAs.nav.billing = "বিলিং আৰু ক্ৰেডিট";
      webAs.nav.settings = "ছেটিংছ";
      webAs.nav.profile = "প্ৰফাইল";
      webAs.nav.gallery = "গেলেৰী";
      webAs.nav.notifications = "জাননী";
    }

    fs.writeFileSync(webAsPath, JSON.stringify(webAs, null, 2), "utf-8");
    console.log(`✓ Created ${webAsPath} (${fs.statSync(webAsPath).size} bytes)`);
  }

  // 2. Mobile User app/assets/language/as.json
  const mobileBnPath = path.join(root, "..", "User app", "assets", "language", "bn.json");
  const mobileAsPath = path.join(root, "..", "User app", "assets", "language", "as.json");
  if (fs.existsSync(mobileBnPath)) {
    console.log(`Processing ${mobileBnPath} -> ${mobileAsPath}...`);
    const mobileBn = JSON.parse(fs.readFileSync(mobileBnPath, "utf-8"));
    const mobileAs = processObject(mobileBn);

    // Explicit mobile app adjustments
    mobileAs["language"] = "ভাষা";
    mobileAs["select_language"] = "ভাষা বাছনি কৰক";
    mobileAs["english"] = "English";
    mobileAs["bangla"] = "বাংলা";
    mobileAs["assamese"] = "অসমীয়া";
    mobileAs["home"] = "হোম";
    mobileAs["projects"] = "প্ৰকল্প";
    mobileAs["activity"] = "কাৰ্যকলাপ";
    mobileAs["profile"] = "প্ৰফাইল";
    mobileAs["camera"] = "কেমেৰা";
    mobileAs["gallery"] = "গেলেৰী";
    mobileAs["upload"] = "আপলোড";
    mobileAs["save"] = "সংৰক্ষণ";
    mobileAs["cancel"] = "বাতিল";
    mobileAs["delete"] = "মচি পেলাওক";
    mobileAs["edit_profile"] = "প্ৰফাইল সম্পাদনা";
    mobileAs["update_profile"] = "প্ৰফাইল আপডেট কৰক";
    mobileAs["video_studio"] = "ভিডিঅ’ ষ্টুডিঅ’";
    mobileAs["cloud_gallery"] = "ক্লাউড গেলেৰী";

    fs.writeFileSync(mobileAsPath, JSON.stringify(mobileAs, null, 2), "utf-8");
    console.log(`✓ Created ${mobileAsPath} (${fs.statSync(mobileAsPath).size} bytes)`);
  }

  console.log("\nAssamese dictionaries generated successfully!");
}

main();
