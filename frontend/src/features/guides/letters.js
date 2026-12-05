/**
 * Letter templates for the takedown and school/university letter tools.
 * Available in English, Amharic and Afaan Oromoo. Each returns { subject, body }.
 */

const CONTENT_EN = {
  photo: "a private photo of me",
  video: "a private video of me",
  fake: "a fake account that uses my name or photos",
  threat: "threatening and harassing content directed at me",
  personal: "my personal information (such as my phone number or address)",
};

const CONTENT_AM = {
  photo: "የእኔ የግል ፎቶ",
  video: "የእኔ የግል ቪዲዮ",
  fake: "ስሜን ወይም ፎቶዎቼን የሚጠቀም የውሸት መለያ",
  threat: "በእኔ ላይ ያነጣጠረ የዛቻና የትንኮሳ ይዘት",
  personal: "የግል መረጃዬ (እንደ ስልክ ቁጥሬ ወይም አድራሻዬ ያሉ)",
};

const CONTENT_OM = {
  photo: "suuraa koo dhuunfaa",
  video: "viidiyoo koo dhuunfaa",
  fake: "herrega sobaa maqaa ykn suuraa koo fayyadamu",
  threat: "qabiyyee doorsisaa fi dararaa natti xiyyeeffate",
  personal: "odeeffannoo koo dhuunfaa (kan akka lakkoofsa bilbilaa ykn teessoo koo)",
};

function formatDate(value, language) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString(language === "en" ? "en-GB" : `${language}-ET`, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return value;
  }
}

export function buildTakedownLetter({ language, type, link, platform, contentType, firstSeen, name }) {
  const date = formatDate(firstSeen, language);
  const where = type === "telegram" ? "Telegram" : platform || (language === "am" ? "የእርስዎ መድረክ" : "your platform");

  if (language === "om") {
    const what = CONTENT_OM[contentType] || CONTENT_OM.photo;
    const place = type === "telegram" ? "Telegram" : platform || "waltajjii keessan";
    const greeting = type === "admin" ? "Bulchaa garee/chaanaalii kabajamoo," : type === "telegram" ? "Garee Miidhaa Telegram kabajamoo," : "Nama ilaallatu hundaaf,";
    return {
      subject: "Gaaffii qabiyyee hayyama koo malee qoodame akka haqamu",
      body: [
        greeting,
        "",
        `Qabiyyeen armaan gadii ${what} yoo ta'u, hayyama koo malee ${place} irratti qoodameera:`,
        `Liinkii: ${link || "[liinkii]"}`,
        date ? `Yeroo jalqabaaf kan arge: ${date}` : null,
        "",
        "Qabiyyeen kun akka qoodamu hin hayyamne. Qoodamuun isaa miidhaa guddaa natti geessisaa jira.",
        type === "admin"
          ? "Maaloo battalumatti haqaa, nama qoode sana ari'aa, garee ykn chaanaalii keessan keessatti akka irra deebi'ee hin qoodamne dhorkaa."
          : "Maaloo battalumatti haqaa, akka irra deebi'ee hin qoodamne dhorkaa. Qabiyyeen kun seera tajaajila keessanii kan qabiyyee dhuunfaa hayyama malee qooduu fi dararaa hin hayyamne cabsa.",
        "Garagalcha qabiyyee kanaa fi liinkii isaa akka ragaatti olkaa'eera.",
        "",
        "Galatoomaa,",
        name || "Nama qabiyyee kana keessatti mul'atu",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    };
  }

  if (language === "am") {
    const what = CONTENT_AM[contentType] || CONTENT_AM.photo;
    const greeting = type === "admin" ? "ለግሩፑ/ለቻናሉ አስተዳዳሪ፣" : "ለሚመለከተው ሁሉ፣";
    return {
      subject: "ያለ ፈቃዴ የተጋራ ይዘት እንዲወገድ የቀረበ ጥያቄ",
      body: [
        greeting,
        "",
        `የሚከተለው ይዘት ${what} ሲሆን ያለ ፈቃዴ በ${where} ላይ ተጋርቷል፦`,
        `ሊንክ፦ ${link || "[ሊንክ]"}`,
        date ? `መጀመሪያ ያየሁት፦ ${date}` : null,
        "",
        "ይህ ይዘት እንዲጋራ አልፈቀድኩም። መጋራቱ በእኔ ላይ ከፍተኛ ጉዳት እያደረሰ ነው።",
        type === "admin"
          ? "እባክዎ ይዘቱን ወዲያውኑ ያስወግዱ፤ ያጋራውን ሰው ያግዱ፤ እንደገና እንዳይጋራም ይከላከሉ።"
          : "እባክዎ ይዘቱን ወዲያውኑ ያስወግዱ፤ እንደገና እንዳይጋራም ይከላከሉ። ይህ ይዘት የእርስዎን የአገልግሎት ደንቦች ይጥሳል።",
        "የዚህን ይዘትና የሊንኩን ቅጂዎች እንደ ማስረጃ አስቀምጫለሁ።",
        "",
        "ከምስጋና ጋር፣",
        name || "በይዘቱ ላይ የሚታየው ሰው",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    };
  }

  const what = CONTENT_EN[contentType] || CONTENT_EN.photo;
  const greeting = type === "admin" ? "Dear group/channel admin," : type === "telegram" ? "Dear Telegram Abuse Team," : "To whom it may concern,";
  return {
    subject: "Request to remove content shared without my consent",
    body: [
      greeting,
      "",
      `The following content is ${what} and was shared on ${where} without my consent:`,
      `Link: ${link || "[link]"}`,
      date ? `First noticed: ${date}` : null,
      "",
      "I did not agree to this content being shared. Sharing it is causing me serious harm.",
      type === "admin"
        ? "Please remove it immediately, ban the person who shared it, and stop it from being shared again in your group or channel."
        : "Please remove it immediately and prevent it from being shared again. This content violates your terms of service, which do not allow the non-consensual sharing of private content or harassment.",
      "I have kept copies of this content and its link as evidence.",
      "",
      "Thank you,",
      name || "The person shown in this content",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
}

const REQUESTS_EN = {
  investigate: "investigate the harassment and take steps to stop it",
  extension: "give me extra time for assignments affected by this situation",
  exam: "allow me to reschedule exams if needed",
  confidential: "keep my report confidential and share it only with staff who need to act on it",
  counselling: "connect me with counselling support",
};

const REQUESTS_AM = {
  investigate: "ትንኮሳውን እንዲያጣሩና እንዲያስቆሙ",
  extension: "በዚህ ሁኔታ ለተጎዱ የምደባ ሥራዎች ተጨማሪ ጊዜ እንዲሰጡኝ",
  exam: "ካስፈለገ ፈተናዎችን እንዳዘዋውር እንዲፈቅዱልኝ",
  confidential: "ሪፖርቴን ሚስጥራዊ አድርገው እርምጃ መውሰድ ለሚገባቸው ሠራተኞች ብቻ እንዲያጋሩ",
  counselling: "ከምክር አገልግሎት ጋር እንዲያገናኙኝ",
};

const REQUESTS_OM = {
  investigate: "dararaa sana akka qorattanii fi dhaabsisuuf tarkaanfii akka fudhattan",
  extension: "hojiiwwan barnootaa haala kanaan miidhamaniif yeroo dabalataa akka naaf kennitan",
  exam: "yoo barbaachise qormaata akka irra deebi'ee beellamu akka naaf hayyamtan",
  confidential: "gabaasa koo iccitiin eegdanii hojjettoota tarkaanfii fudhachuu qaban qofaaf akka qooddan",
  counselling: "deeggarsa gorsaa waliin akka na walqunnamsiiftan",
};

export function buildSchoolLetter({ language, institution, office, what, requests, name }) {
  const chosen = Object.entries(requests).filter(([, on]) => on).map(([key]) => key);

  if (language === "om") {
    return {
      subject: "Gabaasa dararaa fi gaaffii deeggarsa barnootaa",
      body: [
        `${office || "Waajjira ilaallatu"} kabajamoo,`,
        institution ? `${institution}` : null,
        "",
        "Toora interneetii irratti (miidiyaa hawaasaa ykn ergaadhaan) dararaan natti raawwatamaa jiraachuu isaa beeksisuuf barreessaa jira.",
        what ? `Waan ta'e: ${what}` : null,
        "",
        "Haalli kun nageenya, fayyaa fi barnoota koo miidhaa jira. Kanaaf maaloo:",
        ...chosen.map((key) => `• ${REQUESTS_OM[key]}`),
        "",
        "Ragaa (suuraa iskiriinii guyyaa waliin) qaba; yeroo barbaachisutti dhiyeessuu nan danda'a.",
        "",
        "Deeggarsa keessaniif galatoomaa,",
        name || "[Maqaa]",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    };
  }

  if (language === "am") {
    return {
      subject: "የትንኮሳ ሪፖርትና የትምህርት ድጋፍ ጥያቄ",
      body: [
        `ለ${office || "የሚመለከተው ቢሮ"}፣`,
        institution ? `${institution}` : null,
        "",
        "በኦንላይን (በማህበራዊ ሚዲያ ወይም በመልእክት) ትንኮሳ እየደረሰብኝ መሆኑን ለማሳወቅ እጽፋለሁ።",
        what ? `የሆነው፦ ${what}` : null,
        "",
        "ይህ ሁኔታ ደህንነቴን፣ ጤንነቴንና ትምህርቴን እየጎዳ ነው። ስለዚህ እባክዎ፦",
        ...chosen.map((key) => `• ${REQUESTS_AM[key]}`),
        "",
        "ማስረጃዎች (ስክሪንሾቶችና ቀኖች) አሉኝ፤ ሲያስፈልግ ማቅረብ እችላለሁ።",
        "",
        "ከምስጋና ጋር፣",
        name || "[ስም]",
      ]
        .filter((line) => line !== null)
        .join("\n"),
    };
  }

  return {
    subject: "Report of harassment and request for academic support",
    body: [
      `Dear ${office || "Gender Office"},`,
      institution ? `${institution}` : null,
      "",
      "I am writing to report that I am experiencing online harassment (on social media or by message).",
      what ? `What happened: ${what}` : null,
      "",
      "This situation is affecting my safety, my wellbeing and my studies. I kindly ask you to:",
      ...chosen.map((key) => `• ${REQUESTS_EN[key]}`),
      "",
      "I have evidence (screenshots with dates) and can share it when needed.",
      "",
      "Thank you for your support,",
      name || "[Name]",
    ]
      .filter((line) => line !== null)
      .join("\n"),
  };
}
