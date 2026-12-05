// SafeSignal extension popup: checks a message with the same on-device checker as the website.
import { createAnalyzer } from "./lib/analyzerCore.js";

const TEXT = {
  en: {
    message: "Message to check", device: "Checked on your device. Nothing is sent anywhere.", check: "Check message",
    advice: "What you can do", guide: "Open help guide", site: "Open SafeSignal", settings: "Settings",
    siteLabel: "SafeSignal website address", save: "Save", disclaimer: "This is an automatic check and can be wrong. If you feel unsafe, trust that feeling.",
    levels: { low: "Low risk", medium: "Medium risk", high: "High risk" }, none: "No common warning signs found.",
    scripts: { ETHIOPIC: "Ge'ez script", LATIN: "Latin letters", LATIN_AMHARIC: "Amharic in Latin letters", LATIN_OROMO: "Afaan Oromoo", MIXED: "Mixed" },
    categories: { THREAT: "Threat of violence", BLACKMAIL: "Blackmail", STALKING: "Stalking or monitoring", HARASSMENT: "Harassment or slur", SCAM: "Money scam", PHISHING: "Phishing", URGENCY: "Pressure to act fast" },
    tips: { high: ["Don't reply, and never send money, codes or photos.", "Take screenshots and keep the message as evidence.", "If you feel in danger, call the police: 991."], medium: ["Don't reply or send money, codes or photos.", "Save the evidence, then block the sender."], low: ["If something still feels wrong, don't reply and look up the sender."] },
    matched: "Words that raised concern:",
  },
  am: {
    message: "የሚፈተሽ መልእክት", device: "በመሣሪያዎ ላይ ይፈተሻል። ምንም ወደየትም አይላክም።", check: "መልእክቱን ፈትሽ",
    advice: "ማድረግ የሚችሉት", guide: "የእገዛ መመሪያ ክፈት", site: "SafeSignalን ክፈት", settings: "ቅንብሮች",
    siteLabel: "የSafeSignal ድረ-ገጽ አድራሻ", save: "አስቀምጥ", disclaimer: "ይህ አውቶማቲክ ፍተሻ ነው፤ ሊሳሳት ይችላል። ደህንነት ካልተሰማዎት ስሜትዎን ይመኑ።",
    levels: { low: "ዝቅተኛ ስጋት", medium: "መካከለኛ ስጋት", high: "ከፍተኛ ስጋት" }, none: "የተለመዱ የማስጠንቀቂያ ምልክቶች አልተገኙም።",
    scripts: { ETHIOPIC: "የግዕዝ ፊደል", LATIN: "የላቲን ፊደል", LATIN_AMHARIC: "አማርኛ በላቲን ፊደል", LATIN_OROMO: "አፋን ኦሮሞ", MIXED: "የተቀላቀለ" },
    categories: { THREAT: "የጥቃት ዛቻ", BLACKMAIL: "ማስፈራራትና ማስገደድ", STALKING: "ክትትል", HARASSMENT: "ትንኮሳ ወይም ስድብ", SCAM: "የገንዘብ ማጭበርበር", PHISHING: "የመረጃ ማጭበርበር", URGENCY: "በፍጥነት እንዲወስኑ ግፊት" },
    tips: { high: ["አይመልሱ፤ ገንዘብ፣ ኮድ ወይም ፎቶ በፍጹም አይላኩ።", "ስክሪንሾት ያንሱ፤ መልእክቱን እንደ ማስረጃ ያስቀምጡ።", "አደጋ ላይ እንደሆኑ ከተሰማዎት ፖሊስ ይደውሉ፦ 991።"], medium: ["አይመልሱ፤ ገንዘብ፣ ኮድ ወይም ፎቶ አይላኩ።", "ማስረጃውን ያስቀምጡ፤ ከዚያ ላኪውን ያግዱ።"], low: ["አሁንም የሆነ ነገር ትክክል ካልመሰለዎት አይመልሱ፤ ላኪውን ይፈልጉ።"] },
    matched: "ስጋት የፈጠሩ ቃላት፦",
  },
  om: {
    message: "Ergaa qoratamu", device: "Meeshaa kee irratti qoratama. Wanti tokkollee bakka kamiyyuu hin ergamu.", check: "Ergaa qoradhu",
    advice: "Waan gochuu dandeessu", guide: "Qajeelfama gargaarsaa bani", site: "SafeSignal bani", settings: "Qindaa'ina",
    siteLabel: "Teessoo marsariitii SafeSignal", save: "Olkaa'i", disclaimer: "Kun qorannoo ofumaan hojjetuudha, dogoggoruu danda'a. Nagaa akka hin taane yoo sitti dhaga'ame, miira kee amani.",
    levels: { low: "Balaa xiqqaa", medium: "Balaa giddugaleessaa", high: "Balaa guddaa" }, none: "Mallattoo akeekkachiisaa beekamoo hin arganne.",
    scripts: { ETHIOPIC: "Qubee Gi'iiz", LATIN: "Qubee Laatinii", LATIN_AMHARIC: "Afaan Amaaraa qubee Laatiniin", LATIN_OROMO: "Afaan Oromoo", MIXED: "Walmakaa" },
    categories: { THREAT: "Doorsisa jeequmsaa", BLACKMAIL: "Doorsisaan dirqisiisuu", STALKING: "Hordoffii dhoksaa", HARASSMENT: "Dararaa ykn arrabsoo", SCAM: "Gowwoomsaa maallaqaa", PHISHING: "Hatama odeeffannoo", URGENCY: "Ariitiin akka hojjettu dhiibbaa" },
    tips: { high: ["Deebii hin kenniin; maallaqa, koodii ykn suuraa gonkumaa hin ergin.", "Suuraa iskiriinii kaasi, ergaa kana akka ragaatti olkaa'i.", "Yoo balaa keessa akka jirtu sitti dhaga'ame, poolisii bilbili: 991."], medium: ["Deebii hin kenniin; maallaqa, koodii ykn suuraa hin ergin.", "Ragaa olkaa'iitii nama erge sana dhorki."], low: ["Ammallee wanti tokko sirrii hin fakkaanne yoo ta'e, deebii hin kenniin, nama erge sana barbaadi."] },
    matched: "Jechoota yaaddoo kaasan:",
  },
  ti: {
    message: "ዝምርመር መልእኽቲ", device: "ኣብ መሳርሒኹም ይፍተሽ። ዝኾነ ነገር ናብ ዝኾነ ቦታ ኣይለኣኽን።", check: "መልእኽቲ ፈትሽ",
    advice: "ክትገብርዎ እትኽእሉ", guide: "መምርሒ ሓገዝ ክፈት", site: "SafeSignal ክፈት", settings: "ቅጥዕታት",
    siteLabel: "ኣድራሻ መርበብ SafeSignal", save: "ዓቅብ", disclaimer: "እዚ ኣውቶማቲክ ምርመራ እዩ፤ ክጋገ ይኽእል። ውሕስነት እንተዘይተሰሚዑኩም ስምዒትኩም እመኑ።",
    levels: { low: "ትሑት ሓደጋ", medium: "ማእከላይ ሓደጋ", high: "ልዑል ሓደጋ" }, none: "ልሙዳት ምልክታት መጠንቀቕታ ኣይተረኽቡን።",
    scripts: { ETHIOPIC: "ፊደል ግዕዝ", LATIN: "ፊደል ላቲን", LATIN_AMHARIC: "ኣምሓርኛ ብፊደል ላቲን", LATIN_OROMO: "ኣፋን ኦሮሞ", MIXED: "ዝተሓዋወሰ" },
    categories: { THREAT: "ምፍርራሕ ዓመጽ", BLACKMAIL: "ምግዳድ ብምፍርራሕ", STALKING: "ምክትታል", HARASSMENT: "ምጽቃጥ ወይ ጸርፊ", SCAM: "ምትላል ገንዘብ", PHISHING: "ምትላል ሓበሬታ", URGENCY: "ብቕልጡፍ ንኽትውስኑ ጸቕጢ" },
    tips: { high: ["ኣይትመልሱ፤ ገንዘብ፣ ኮድ ወይ ስእሊ ፈጺምኩም ኣይትስደዱ።", "ስክሪንሾት ኣልዕሉ፤ ነቲ መልእኽቲ ከም መረጋገጺ ዓቅቡ።", "ኣብ ሓደጋ ከም ዘለኹም እንተተሰሚዑኩም ፖሊስ ደውሉ፦ 991።"], medium: ["ኣይትመልሱ፤ ገንዘብ፣ ኮድ ወይ ስእሊ ኣይትስደዱ።", "መረጋገጺ ዓቅቡ፤ ድሕሪኡ ነቲ ሰዳዲ ዕገትዎ።"], low: ["ገና ገለ ነገር ቅኑዕ እንተዘይመሲሉኩም ኣይትመልሱ፤ ነቲ ሰዳዲ ድለዩ።"] },
    matched: "ስግኣት ዘለዓዓሉ ቃላት፦",
  },
};

const GUIDE_FOR = { BLACKMAIL: "blackmail", STALKING: "tracking", PHISHING: "passwords", HARASSMENT: "report-platforms", THREAT: "document" };
const $ = (id) => document.getElementById(id);

let analyzer;
let language = "en";
let site = "http://localhost:5173";
let lastResult = null;

function render() {
  const text = TEXT[language];
  document.documentElement.lang = language;
  $("label-message").textContent = text.message;
  $("hint-device").textContent = text.device;
  $("check").textContent = text.check;
  $("label-advice").textContent = text.advice;
  $("open-guide").textContent = text.guide;
  $("open-site").textContent = text.site;
  $("label-settings").textContent = text.settings;
  $("label-site").textContent = text.siteLabel;
  $("save-site").textContent = text.save;
  $("hint-disclaimer").textContent = text.disclaimer;
  if (lastResult) showResult(lastResult);
}

function showResult(result) {
  const text = TEXT[language];
  lastResult = result;
  $("result").hidden = false;
  $("level").textContent = text.levels[result.level];
  $("level").className = `badge ${result.level}`;
  $("scripts").textContent = result.scripts.map((script) => text.scripts[script]).join(" · ");
  const categories = $("categories");
  categories.replaceChildren(
    ...(result.categories.length ? result.categories : ["NONE"]).map((category) => {
      const item = document.createElement("li");
      item.textContent = category === "NONE" ? text.none : text.categories[category];
      return item;
    })
  );
  $("matches").textContent = result.matches.length ? `${text.matched} ${result.matches.join(", ")}` : "";
  $("advice").replaceChildren(
    ...text.tips[result.level].map((tip) => {
      const item = document.createElement("li");
      item.textContent = tip;
      return item;
    })
  );
  const guide = result.categories.map((category) => GUIDE_FOR[category]).find(Boolean);
  $("open-guide").hidden = !guide;
  $("open-guide").onclick = () => chrome.tabs.create({ url: `${site}/guides/${guide}` });
}

async function init() {
  const lexicon = await (await fetch(chrome.runtime.getURL("lib/lexicon.json"))).json();
  analyzer = createAnalyzer(lexicon);

  const saved = await chrome.storage.local.get(["language", "site"]);
  const uiLanguage = (chrome.i18n?.getUILanguage?.() || "en").slice(0, 2);
  language = saved.language || (TEXT[uiLanguage] ? uiLanguage : "en");
  site = saved.site || site;
  $("language").value = language;
  $("site").value = site;
  render();

  const { pendingText } = await chrome.storage.session.get("pendingText");
  if (pendingText) {
    $("message").value = pendingText;
    await chrome.storage.session.remove("pendingText");
    showResult(analyzer.analyzeMessage(pendingText));
  }

  $("check").onclick = () => {
    const value = $("message").value.trim();
    if (value) showResult(analyzer.analyzeMessage(value));
  };
  $("language").onchange = async (event) => {
    language = event.target.value;
    await chrome.storage.local.set({ language });
    render();
  };
  $("open-site").onclick = () => chrome.tabs.create({ url: `${site}/analyzer` });
  $("save-site").onclick = async () => {
    site = ($("site").value || site).replace(/\/+$/, "");
    await chrome.storage.local.set({ site });
  };
}

init();
