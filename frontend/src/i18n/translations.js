/**
 * SafeSignal UI translations.
 *
 * - Keys are grouped by area (nav, home, modules, ...).
 * - English is the fallback: if a key is missing in Amharic or Tigrinya,
 *   the English text is shown instead, so the UI never breaks.
 * - Use {name} placeholders for values, e.g. t("placeholder.owner", { module: "incidents" }).
 *
 * Amharic and Tigrinya text should be reviewed by a native speaker before the demo.
 *
 * Text for the Safety Guide, AI features, vault, disguise mode, partners and the
 * assistant lives in ./extra/{en,am,om,ti}.js and is merged in below.
 * Afaan Oromoo's main screens are in ./om.js.
 */
import extraAm from "./extra/am";
import extraEn from "./extra/en";
import extraOm from "./extra/om";
import extraTi from "./extra/ti";
import om from "./om";
import moreAm from "./more/am";
import moreEn from "./more/en";
import moreOm from "./more/om";
import moreTi from "./more/ti";

const en = {
  app: {
    name: "SafeSignal",
    tagline: "Online safety, privately, in your language",
  },
  nav: {
    home: "Home",
    analyzer: "Account Watch",
    incidents: "Incidents",
    emergency: "Check-Ins",
    community: "Community",
    account: "My Account",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    main: "Main navigation",
    skip: "Skip to content",
  },
  lang: {
    label: "Language",
  },
  quickExit: {
    button: "Quick exit",
    hint: "Press Esc twice to leave this site instantly",
  },
  common: {
    loading: "Loading…",
    retry: "Try again",
    error: "Something went wrong. Please try again.",
    comingSoon: "Coming soon",
  },
  home: {
    eyebrow: "Safe. Private. Yours.",
    title: "Stay safe online, privately and in your language",
    subtitle:
      "Check suspicious messages and accounts, warn others, and make sure someone you trust knows if you need help.",
    ctaPrimary: "Check a message or account",
    ctaSecondary: "Set up a safety check-in",
    pillarsTitle: "How SafeSignal protects you",
    pillars: {
      detect: {
        title: "Detect",
        text: "Check if a message is a threat or scam, and see if others reported the same account.",
        link: "Open Account Watch",
      },
      report: {
        title: "Report",
        text: "Record what happened and where, so others can stay alert in that area.",
        link: "Report an incident",
      },
      protect: {
        title: "Protect",
        text: "Set a check-in. If you don't confirm you're safe in time, your trusted contact is alerted.",
        link: "Set up a check-in",
      },
      connect: {
        title: "Connect",
        text: "Share experiences and support each other in a moderated, anonymous community.",
        link: "Visit the community",
      },
    },
    privacyTitle: "Your privacy comes first",
    privacy: {
      choose: "You choose what is saved. Nothing is stored without your consent.",
      device: "Message analysis is designed to run on your device.",
      delete: "Delete your data permanently at any time.",
      exit: "Press Esc twice or tap Quick exit to leave instantly.",
    },
    dangerTitle: "In immediate danger?",
    dangerText: "SafeSignal is not an emergency service. Contact local police or emergency services right away.",
    numbers: { police: "Police", ambulance: "Ambulance", fire: "Fire" },
    devStatus: "Backend (dev only)",
    devChecking: "checking…",
    devOffline: "offline: start Django on port 8000",
  },
  modules: {
    analyzer: {
      title: "Account Watch & Message Analyzer",
      subtitle: "Check a suspicious message or look up an account.",
    },
    incidents: {
      title: "Incident Reporting & Safety Alerts",
      subtitle: "Report what happened and see alerts for an area.",
    },
    emergency: {
      title: "Emergency Contacts & Safety Check-Ins",
      subtitle: "Choose a trusted contact and set a safety check-in.",
    },
    community: {
      title: "Community",
      subtitle: "A safe, moderated space to share and support each other.",
    },
    auth: {
      title: "Sign In, Preferences & Consent",
      subtitle: "Manage your account, language and privacy choices.",
    },
  },
  analyzer: {
    "tabs": {
      "message": "Check a message",
      "account": "Look up an account"
    },
    "demo": "Showing demo data: the Account Watch server isn't connected yet.",
    "message": {
      "label": "Paste the message you received",
      "placeholder": "Paste the message here…",
      "hint": "Checked on your device. The message is not sent anywhere.",
      "submit": "Check message",
      "clear": "Clear",
      "empty": "Paste a message first."
    },
    "result": {
      "title": "Result",
      "level": {
        "low": "Low risk",
        "medium": "Medium risk",
        "high": "High risk"
      },
      "score": "Risk score: {score} out of 100",
      "found": "What we found",
      "matched": "Words and links that raised concern",
      "none": "We didn't find common warning signs. That doesn't guarantee the message is safe, so trust your instincts.",
      "lookupSender": "Look up the sender's account",
      "lookupNumber": "Look up {phone}",
      "privacy": "Checked on your device. Nothing was saved.",
      "disclaimer": "This is an automatic check and can be wrong."
    },
    "categories": {
      "THREAT": {
        "title": "Threat of violence",
        "text": "The message threatens to hurt you or someone close to you."
      },
      "BLACKMAIL": {
        "title": "Blackmail",
        "text": "The message threatens to share private photos or information unless you do something."
      },
      "STALKING": {
        "title": "Stalking or monitoring",
        "text": "The sender says they know where you are or are watching you."
      },
      "HARASSMENT": {
        "title": "Harassment or insults",
        "text": "The message contains insulting or degrading language."
      },
      "SCAM": {
        "title": "Money scam",
        "text": "The message asks for money or promises a prize or quick profit."
      },
      "PHISHING": {
        "title": "Phishing",
        "text": "The message asks for a code or password, or wants you to click a link."
      },
      "URGENCY": {
        "title": "Pressure to act fast",
        "text": "The message pushes you to act immediately, a common pressure tactic."
      },
      "OTHER": {
        "title": "Something else",
        "text": "Another kind of suspicious message."
      }
    },
    "advice": {
      "title": "What you can do",
      "noReply": "Don't reply, and never send money, codes or photos.",
      "save": "Take screenshots and keep the message as evidence.",
      "block": "Block the sender after saving the evidence.",
      "checkin": "Set up a safety check-in with someone you trust.",
      "police": "If you feel in danger, contact the police.",
      "trust": "If something still feels wrong, don't reply and look up the sender."
    },
    "account": {
      "platform": "Platform",
      "identifier": "Username, link or phone number",
      "identifierHint": "For example @abebe_1, t.me/abebe_1 or 0911 22 33 44",
      "submit": "Search",
      "empty": "Enter an account to search.",
      "invalidPhone": "Enter a valid Ethiopian phone number, for example 0911 22 33 44.",
      "searchingFor": "Results for {account} on {platform}",
      "resultOne": "1 person reported receiving suspicious messages from this account.",
      "resultMany": "{count} people reported receiving suspicious messages from this account.",
      "lastReported": "Last reported: {date}",
      "commonTypes": "Most reported types",
      "neutralNote": "Reports come from SafeSignal users. They are not a verified judgement about the account.",
      "noReports": "No reports yet for this account.",
      "noReportsNote": "This doesn't mean the account is safe. If it sent you something suspicious, report it to warn others.",
      "reportButton": "Report this account"
    },
    "platforms": {
      "TELEGRAM": "Telegram",
      "PHONE": "Phone / SMS",
      "FACEBOOK": "Facebook",
      "INSTAGRAM": "Instagram",
      "TIKTOK": "TikTok",
      "WHATSAPP": "WhatsApp",
      "OTHER": "Other"
    },
    "report": {
      "title": "Report this account",
      "intro": "Your report is anonymous. Other users only see the total number of reports.",
      "evidence": "Paste the message you received",
      "evidenceHint": "Required. This helps confirm the report is real.",
      "evidenceShort": "Please paste the message (at least 10 characters).",
      "category": "What kind of message was it?",
      "share": "Let others see this message text so they can recognize similar messages",
      "confirm": "I confirm this report is true. False reports are removed.",
      "confirmRequired": "Please confirm that the report is true.",
      "submit": "Send report",
      "cancel": "Cancel",
      "success": "Thank you. Your report was added.",
      "duplicate": "You already reported this account.",
      "limit": "You've reached today's report limit. Please try again tomorrow."
    }
  },
  emergency: {
    "demo": "Demo mode: check-ins aren't connected to the server yet, so no real messages are sent.",
    "pins": {
      "title": "Your PINs",
      "intro": "You confirm you're safe with a PIN. Choose two different PINs (4 to 6 digits).",
      "safe": "Safe PIN",
      "safeHint": "Use this when you are really safe.",
      "duress": "Emergency PIN",
      "duressHint": "If someone forces you to check in, enter this one instead. The screen looks exactly the same, but your contact is secretly alerted.",
      "enter": "PIN",
      "repeat": "Repeat PIN",
      "save": "Save PINs",
      "errorFormat": "PINs must be 4 to 6 digits.",
      "errorMatch": "The PINs you repeated don't match.",
      "errorSame": "Your safe PIN and emergency PIN must be different.",
      "saved": "PINs saved. Don't share them with anyone.",
      "isSet": "Your PINs are set.",
      "change": "Change PINs"
    },
    "contacts": {
      "title": "Trusted contacts",
      "intro": "This person is alerted if you don't confirm you're safe in time. They must accept first.",
      "name": "Name",
      "relationship": "Relationship (optional)",
      "relationshipPlaceholder": "e.g. sister, friend",
      "channel": "How should we alert them?",
      "channels": {
        "SMS": "SMS",
        "TELEGRAM": "Telegram",
        "EMAIL": "Email"
      },
      "phone": "Phone number",
      "telegram": "Telegram username",
      "email": "Email address",
      "add": "Send invitation",
      "addAnother": "Add a trusted contact",
      "remove": "Remove",
      "status": {
        "PENDING": "Waiting for them to accept",
        "ACCEPTED": "Accepted"
      },
      "none": "No trusted contacts yet.",
      "invited": "We sent {name} an invitation. They need to accept before you can choose them for a check-in.",
      "errorName": "Enter a name.",
      "errorEmail": "Enter a valid email address.",
      "errorTelegram": "Enter a Telegram username."
    },
    "start": {
      "title": "Start a check-in",
      "intro": "Tell us when you expect to be safe. If you don't confirm by then, we alert your trusted contact.",
      "contact": "Who should we alert?",
      "noAccepted": "Add a trusted contact and wait for them to accept before starting a check-in.",
      "needPins": "Set your PINs first (below).",
      "duration": "I'll check in within",
      "minutes": "{n} min",
      "hour": "1 hour",
      "hours": "{n} hours",
      "grace": "Extra time before alerting",
      "message": "Note for your contact (optional)",
      "messagePlaceholder": "e.g. Meeting someone from Telegram at a café near Bole.",
      "location": "Share my location with my contact if I don't check in",
      "locationHint": "Your location is only sent if the alert goes out.",
      "locationDenied": "Check-in started, but we couldn't get your location. It will work without it.",
      "submit": "Start check-in"
    },
    "active": {
      "title": "Check-in running",
      "until": "Confirm you're safe by {time}.",
      "remaining": "Time left",
      "contactLabel": "Trusted contact: {name}",
      "overdueTitle": "Time's up. Are you safe?",
      "overdueText": "Confirm now. We'll alert {name} in {time}.",
      "alertedTitle": "We alerted {name}",
      "alertedText": "Your trusted contact was told you didn't confirm you're safe. If you're okay, contact them directly.",
      "pinLabel": "Enter your PIN",
      "safeButton": "I'm safe",
      "extend": "Add 15 minutes",
      "cancel": "Cancel check-in",
      "wrongPin": "That PIN isn't right. Try again.",
      "confirmed": "You're checked in safely. Take care.",
      "cancelled": "Check-in cancelled.",
      "newCheckin": "Start a new check-in"
    },
    "demoPanel": {
      "title": "Demo controls (for presenting only)",
      "explain": "These buttons simulate what the server and the contact will do. Remove this panel in a real release.",
      "accept": "Simulate {name} accepting",
      "skip": "Skip to the deadline",
      "skipGrace": "Skip past the extra time",
      "log": "Messages that would be sent",
      "logEmpty": "No messages yet.",
      "reset": "Reset demo"
    }
  },
  incidents: {
    "tabs": {
      "report": "Report an incident",
      "alerts": "Area alerts",
      "evidence": "Evidence report"
    },
    "demo": "Showing demo data: the Incidents server isn't connected yet.",
    "categories": {
      "VERBAL_HARASSMENT": "Verbal harassment or catcalling",
      "PHYSICAL_HARASSMENT": "Unwanted touching",
      "FOLLOWED": "Being followed",
      "THEFT": "Theft or robbery",
      "UNSAFE_TRANSPORT": "Unsafe taxi or ride",
      "UNSAFE_PLACE": "Unsafe place (dark, isolated)",
      "ONLINE_MEETUP": "Unsafe meeting with someone from online",
      "OTHER": "Something else"
    },
    "areas": {
      "ADDIS_KETEMA": "Addis Ketema",
      "AKAKY_KALITI": "Akaky Kaliti",
      "ARADA": "Arada",
      "BOLE": "Bole",
      "GULELE": "Gulele",
      "KIRKOS": "Kirkos",
      "KOLFE_KERANIO": "Kolfe Keranio",
      "LEMI_KURA": "Lemi Kura",
      "LIDETA": "Lideta",
      "NIFAS_SILK_LAFTO": "Nifas Silk-Lafto",
      "YEKA": "Yeka"
    },
    "form": {
      "intro": "Your name is never shown. Only the area and type of incident can appear in anonymous alerts.",
      "category": "What happened?",
      "when": "When did it happen?",
      "area": "Area (sub-city)",
      "landmark": "Nearby landmark (optional)",
      "landmarkPlaceholder": "e.g. near Edna Mall",
      "landmarkHint": "Keep it general. Don't enter a home address.",
      "description": "Describe what happened",
      "descriptionHint": "Only you can see this. It goes into your evidence report.",
      "share": "Include in anonymous area alerts",
      "shareHint": "Other users only see the area and type, and only once an area has 3 or more reports.",
      "submit": "Save report",
      "errorDescription": "Please describe what happened (at least 10 characters).",
      "errorWhen": "Choose a date and time that isn't in the future.",
      "successTitle": "Your report was saved.",
      "successShared": "It will count toward the anonymous alerts for this area. Thank you for helping keep others safe.",
      "successPrivate": "It's private: only you can see it.",
      "toReport": "Create an evidence report",
      "another": "Report another incident"
    },
    "alerts": {
      "area": "Area",
      "period": "Period",
      "lastDays": "Last {n} days",
      "notEnoughTitle": "Not enough reports in {area} to show",
      "notEnoughText": "To protect people who report, we only show an area once it has at least {min} reports. No alerts here doesn't always mean the area is safe.",
      "total": "{count} incidents reported in {area} in the last {days} days",
      "byType": "By type",
      "busiest": "Most reports were in the {time}.",
      "slots": {
        "morning": "morning",
        "afternoon": "afternoon",
        "evening": "evening",
        "night": "night"
      },
      "privacyNote": "Anonymous reports from SafeSignal users. Areas only appear after {min}+ reports, and exact locations are never shown."
    },
    "tips": {
      "title": "Staying safer when you go out",
      "share": "Tell someone you trust where you're going, or set a safety check-in.",
      "transport": "Use registered taxis or ride apps and share the trip details with a friend.",
      "meet": "Meet people from online for the first time in busy public places, during the day if you can.",
      "trust": "If a place or person feels wrong, leave. You don't owe anyone an explanation."
    },
    "report": {
      "title": "Your evidence report",
      "intro": "Choose the incidents to include, then download or print. The report lists the date, time, place and what happened, ready to show to police, school, work or a lawyer.",
      "autoDelete": "Your saved reports are deleted automatically after {days} days (change this on My Account).",
      "keepForever": "Your saved reports are kept until you delete them.",
      "name": "Your name on the report (optional)",
      "nameHint": "Leave blank to keep the report anonymous.",
      "notes": "Extra notes (optional)",
      "download": "Download report",
      "print": "Print or save as PDF",
      "selectOne": "Select at least one incident.",
      "delete": "Delete",
      "fingerprint": "Report fingerprint (SHA-256):",
      "emptyTitle": "No saved incidents yet",
      "emptyText": "Incidents you report are saved here so you can create an evidence report.",
      "emptyAction": "Report an incident",
      "doc": {
        "title": "SafeSignal evidence report",
        "generated": "Generated on {date}",
        "preparedBy": "Prepared by: {name}",
        "count": "Number of incidents: {count}",
        "when": "Date and time",
        "where": "Place",
        "recorded": "Recorded in SafeSignal",
        "what": "What happened",
        "reference": "Reference",
        "notes": "Additional notes",
        "fingerprint": "Fingerprint of this report",
        "disclaimer": "This report was written by the user in SafeSignal. Records were saved at the times shown. The fingerprint changes if any record is edited, so it can be used to check the report wasn't changed."
      }
    }
  },
  community: {
    "demo": "Showing demo posts: the Community server isn't connected yet.",
    "all": "All",
    "topics": {
      "SUPPORT": "Support",
      "SAFETY_TIPS": "Safety tips",
      "SCAM_ALERTS": "Scam alerts",
      "QUESTIONS": "Questions"
    },
    "emptyTitle": "No posts here yet",
    "emptyText": "Be the first to share something helpful.",
    "time": {
      "minutes": "{n} min ago",
      "hours": "{n} h ago",
      "days": "{n} d ago"
    },
    "post": {
      "warning": "This post talks about a difficult experience.",
      "show": "Show post",
      "support": "I support you",
      "replies": "Replies ({n})",
      "report": "Report",
      "reportWhy": "Why are you reporting this post?",
      "reportSend": "Send to moderators",
      "reported": "Thank you. The post is hidden for you and our moderators will review it.",
      "replyLabel": "Write a reply",
      "replyPlaceholder": "Write a kind reply…",
      "replySend": "Send reply"
    },
    "reasons": {
      "HARASSMENT": "Harassment or bullying",
      "PERSONAL_INFO": "Shares someone's personal information",
      "SPAM": "Spam or scam",
      "HARMFUL": "Harmful or dangerous",
      "OTHER": "Something else"
    },
    "form": {
      "title": "Share with the community",
      "topic": "Topic",
      "body": "Your post",
      "placeholder": "Share an experience, a tip, or ask a question…",
      "warning": "This post talks about something difficult",
      "warningHint": "Others will see a warning and choose whether to read it.",
      "postingAs": "Posting anonymously as {name}",
      "submit": "Post",
      "posted": "Your post is shared. Thank you for supporting others.",
      "errorShort": "Please write a little more (at least 10 characters).",
      "errorPhone": "Please remove phone numbers. To warn others about a number, use Account Watch.",
      "errorHandle": "Please remove @usernames so nobody is named publicly. To warn others about an account, use Account Watch.",
      "useAccountWatch": "Open Account Watch"
    },
    "identity": {
      "title": "You're anonymous here",
      "text": "Others only see this nickname, never your name, phone or account.",
      "change": "Get a new nickname"
    },
    "rules": {
      "title": "Community guidelines",
      "kind": "Be kind. Everyone here is going through something.",
      "private": "Don't share your own or anyone else's personal details.",
      "noNames": "Don't name or shame people. Report suspicious accounts in Account Watch instead.",
      "help": "Posts are moderated. If you are in danger, call 991 (police)."
    }
  },
  account: {
    "signin": {
      "title": "Sign in",
      "signupTitle": "Create an account",
      "optional": "An account is optional. Most of SafeSignal works without one.",
      "username": "Username",
      "email": "Email (optional)",
      "emailHint": "Only used to recover your account.",
      "password": "Password",
      "submit": "Sign in",
      "signupSubmit": "Create account",
      "toSignup": "Create an account instead",
      "toSignin": "I already have an account",
      "errorUsername": "Enter a username.",
      "errorEmail": "Enter a valid email address.",
      "errorPassword": "Use at least 8 characters for your password.",
      "errorWrong": "Username or password is incorrect.",
      "signedInTitle": "Your account",
      "signedInAs": "Signed in as {name}",
      "demoUser": "Demo account: the sign-in server isn't connected yet.",
      "signOut": "Sign out"
    },
    "prefs": {
      "title": "Preferences",
      "quickExit": "Quick exit goes to",
      "quickExitHint": "Choose a page that looks ordinary on your screen.",
      "exitOptions": {
        "weather": "Weather search",
        "news": "BBC News Amharic",
        "recipes": "Ethiopian recipes"
      },
      "saved": "Saved."
    },
    "privacy": {
      "title": "Privacy choices",
      "intro": "You decide what SafeSignal keeps. You can change these at any time.",
      "shareIncidents": "Share my incident reports in anonymous area alerts by default",
      "shareIncidentsHint": "You can still choose for each report.",
      "blur": "Hide posts about difficult experiences until I choose to read them",
      "blurHint": "Applies to Community posts marked with a warning.",
      "autoDelete": "Automatically delete my saved reports",
      "autoDeleteHint": "Applies to incidents you saved for your evidence report.",
      "afterDays": "After {n} days",
      "never": "Keep until I delete them",
      "promiseTitle": "Our privacy promise",
      "promise": {
        "noSell": "We never sell or share your data.",
        "minimum": "We only collect what a feature needs to work.",
        "device": "Message checks run on your device and aren't saved.",
        "anonymous": "Community posts and reports are anonymous.",
        "delete": "You can permanently delete everything at any time."
      }
    },
    "delete": {
      "title": "Delete all my data",
      "text": "This permanently deletes everything SafeSignal has stored for you:",
      "items": {
        "reports": "Incident reports and evidence",
        "contacts": "Trusted contacts, PINs and check-ins",
        "community": "Your community nickname",
        "settings": "Your account and settings"
      },
      "warning": "This can't be undone. Reports already counted in anonymous totals stay counted, but nothing links them to you.",
      "word": "DELETE",
      "confirm": "Type {word} to confirm",
      "errorWord": "Type {word} to confirm.",
      "submit": "Delete everything permanently",
      "doneTitle": "All your data was deleted.",
      "doneText": "SafeSignal no longer has any of your information on this device or your account."
    }
  },
  placeholder: {
    text: "This page is being built by the {module} team.",
  },
  footer: {
    privacy: "SafeSignal never shares your information without your permission.",
    rights: "Built for the hackathon by the SafeSignal team.",
  },
  notFound: {
    title: "Page not found",
    text: "The page you are looking for does not exist.",
    back: "Go to home",
  },
};

const am = {
  app: {
    name: "SafeSignal",
    tagline: "የመስመር ላይ ደህንነት፣ በግል፣ በቋንቋዎ",
  },
  nav: {
    home: "መነሻ",
    analyzer: "የመለያ ክትትል",
    incidents: "ክስተቶች",
    emergency: "የደህንነት ማረጋገጫ",
    community: "ማህበረሰብ",
    account: "የእኔ መገለጫ",
    openMenu: "ምናሌ ክፈት",
    closeMenu: "ምናሌ ዝጋ",
    main: "ዋና ማሰሻ",
    skip: "ወደ ይዘቱ ይዝለሉ",
  },
  lang: {
    label: "ቋንቋ",
  },
  quickExit: {
    button: "በፍጥነት ውጣ",
    hint: "ገጹን ወዲያውኑ ለመልቀቅ Esc ሁለት ጊዜ ይጫኑ",
  },
  common: {
    loading: "በመጫን ላይ…",
    retry: "እንደገና ይሞክሩ",
    error: "ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።",
    comingSoon: "በቅርቡ ይመጣል",
  },
  home: {
    eyebrow: "ደህንነቱ የተጠበቀ። ግላዊ። የእርስዎ።",
    title: "በመስመር ላይ ደህንነትዎን ይጠብቁ፣ በግል እና በቋንቋዎ",
    subtitle:
      "አጠራጣሪ መልእክቶችንና መለያዎችን ይፈትሹ፣ ሌሎችን ያስጠንቅቁ፣ እርዳታ ሲያስፈልግዎ የሚያምኑት ሰው እንዲያውቅ ያድርጉ።",
    ctaPrimary: "መልእክት ወይም መለያ ይፈትሹ",
    ctaSecondary: "የደህንነት ማረጋገጫ ያዘጋጁ",
    pillarsTitle: "SafeSignal እንዴት ይጠብቅዎታል",
    pillars: {
      detect: {
        title: "ይለዩ",
        text: "መልእክት ዛቻ ወይም ማጭበርበር መሆኑን ይፈትሹ፤ ሌሎች ያንኑ መለያ ሪፖርት ማድረጋቸውን ይመልከቱ።",
        link: "የመለያ ክትትል ክፈት",
      },
      report: {
        title: "ሪፖርት ያድርጉ",
        text: "የተፈጠረውን እና ቦታውን ይመዝግቡ፤ ሌሎች በዚያ አካባቢ ጥንቃቄ እንዲያደርጉ።",
        link: "ክስተት ሪፖርት ያድርጉ",
      },
      protect: {
        title: "ይጠበቁ",
        text: "የደህንነት ማረጋገጫ ያዘጋጁ። በሰዓቱ ደህና መሆንዎን ካላረጋገጡ የሚያምኑት ሰው ይነገረዋል።",
        link: "ማረጋገጫ ያዘጋጁ",
      },
      connect: {
        title: "ይገናኙ",
        text: "ተሞክሮዎን ያካፍሉ፤ ማንነትዎ በሚጠበቅበት ቁጥጥር ባለው ማህበረሰብ ውስጥ እርስ በርስ ይደጋገፉ።",
        link: "ማህበረሰቡን ይጎብኙ",
      },
    },
    privacyTitle: "የእርስዎ ግላዊነት ይቀድማል",
    privacy: {
      choose: "የሚቀመጠውን እርስዎ ይመርጣሉ። ያለ ፈቃድዎ ምንም አይቀመጥም።",
      device: "የመልእክት ትንተና በመሣሪያዎ ላይ እንዲሠራ ተዘጋጅቷል።",
      delete: "መረጃዎን በማንኛውም ጊዜ እስከመጨረሻው ይሰርዙ።",
      exit: "ወዲያውኑ ለመውጣት Esc ሁለት ጊዜ ይጫኑ ወይም «በፍጥነት ውጣ»ን ይንኩ።",
    },
    dangerTitle: "አሁን አደጋ ላይ ነዎት?",
    dangerText: "SafeSignal የአደጋ ጊዜ አገልግሎት አይደለም። ወዲያውኑ ፖሊስን ወይም የአካባቢውን የአደጋ ጊዜ አገልግሎት ያግኙ።",
    numbers: { police: "ፖሊስ", ambulance: "አምቡላንስ", fire: "እሳት አደጋ" },
  },
  modules: {
    analyzer: {
      title: "የመለያ ክትትል እና የመልእክት ፈታሽ",
      subtitle: "አጠራጣሪ መልእክት ይፈትሹ ወይም መለያ ይፈልጉ።",
    },
    incidents: {
      title: "የክስተት ሪፖርት እና የደህንነት ማንቂያዎች",
      subtitle: "የተፈጠረውን ሪፖርት ያድርጉ፤ የአካባቢ ማንቂያዎችን ይመልከቱ።",
    },
    emergency: {
      title: "የአደጋ ጊዜ ተጠሪዎች እና የደህንነት ማረጋገጫዎች",
      subtitle: "የሚያምኑትን ሰው ይምረጡ እና የደህንነት ማረጋገጫ ያዘጋጁ።",
    },
    community: {
      title: "ማህበረሰብ",
      subtitle: "ለመካፈልና ለመደጋገፍ ደህንነቱ የተጠበቀ፣ ቁጥጥር ያለው ቦታ።",
    },
    auth: {
      title: "መግቢያ፣ ምርጫዎች እና ፈቃድ",
      subtitle: "መለያዎን፣ ቋንቋዎን እና የግላዊነት ምርጫዎችዎን ያስተዳድሩ።",
    },
  },
  analyzer: {
    "tabs": {
      "message": "መልእክት ይፈትሹ",
      "account": "መለያ ይፈልጉ"
    },
    "demo": "የማሳያ መረጃ እየታየ ነው፤ የመለያ ክትትል አገልጋዩ ገና አልተገናኘም።",
    "message": {
      "label": "የደረሰዎትን መልእክት ይለጥፉ",
      "placeholder": "መልእክቱን እዚህ ይለጥፉ…",
      "hint": "በመሣሪያዎ ላይ ይፈተሻል። መልእክቱ ወደየትም አይላክም።",
      "submit": "መልእክቱን ፈትሽ",
      "clear": "አጽዳ",
      "empty": "መጀመሪያ መልእክት ይለጥፉ።"
    },
    "result": {
      "title": "ውጤት",
      "level": {
        "low": "ዝቅተኛ ስጋት",
        "medium": "መካከለኛ ስጋት",
        "high": "ከፍተኛ ስጋት"
      },
      "score": "የስጋት ነጥብ፦ {score} ከ100",
      "found": "ያገኘነው",
      "matched": "ስጋት የፈጠሩ ቃላትና ሊንኮች",
      "none": "የተለመዱ የማስጠንቀቂያ ምልክቶች አላገኘንም። ይህ መልእክቱ ደህና መሆኑን አያረጋግጥም፤ ስሜትዎን ይመኑ።",
      "lookupSender": "የላኪውን መለያ ይፈልጉ",
      "lookupNumber": "{phone}ን ይፈልጉ",
      "privacy": "በመሣሪያዎ ላይ ተፈትሿል። ምንም አልተቀመጠም።",
      "disclaimer": "ይህ አውቶማቲክ ፍተሻ ነው፤ ሊሳሳት ይችላል።"
    },
    "categories": {
      "THREAT": {
        "title": "የጥቃት ዛቻ",
        "text": "መልእክቱ እርስዎን ወይም የቅርብ ሰውዎን ለመጉዳት ይዝታል።"
      },
      "BLACKMAIL": {
        "title": "ማስፈራራትና ማስገደድ",
        "text": "አንድ ነገር ካላደረጉ የግል ፎቶዎችን ወይም መረጃዎችን እንደሚያጋራ ይዝታል።"
      },
      "STALKING": {
        "title": "ክትትል",
        "text": "ላኪው የት እንዳሉ እንደሚያውቅ ወይም እየተከታተለዎት እንደሆነ ይናገራል።"
      },
      "HARASSMENT": {
        "title": "ትንኮሳ ወይም ስድብ",
        "text": "መልእክቱ የሚሰድብ ወይም የሚያዋርድ ቋንቋ አለው።"
      },
      "SCAM": {
        "title": "የገንዘብ ማጭበርበር",
        "text": "መልእክቱ ገንዘብ ይጠይቃል ወይም ሽልማትና ፈጣን ትርፍ ቃል ይገባል።"
      },
      "PHISHING": {
        "title": "የመረጃ ማጭበርበር",
        "text": "መልእክቱ ኮድ ወይም የይለፍ ቃል ይጠይቃል፣ ወይም ሊንክ እንዲጫኑ ይፈልጋል።"
      },
      "URGENCY": {
        "title": "በፍጥነት እንዲወስኑ ግፊት",
        "text": "መልእክቱ ወዲያውኑ እንዲወስኑ ይገፋፋል፤ ይህ የተለመደ የማጭበርበሪያ ዘዴ ነው።"
      },
      "OTHER": {
        "title": "ሌላ",
        "text": "ሌላ ዓይነት አጠራጣሪ መልእክት።"
      }
    },
    "advice": {
      "title": "ማድረግ የሚችሉት",
      "noReply": "አይመልሱ፤ ገንዘብ፣ ኮድ ወይም ፎቶ በፍጹም አይላኩ።",
      "save": "ስክሪንሾት ያንሱ፤ መልእክቱን እንደ ማስረጃ ያስቀምጡ።",
      "block": "ማስረጃውን ካስቀመጡ በኋላ ላኪውን ያግዱ።",
      "checkin": "ከሚያምኑት ሰው ጋር የደህንነት ማረጋገጫ ያዘጋጁ።",
      "police": "አደጋ ላይ እንደሆኑ ከተሰማዎት ፖሊስን ያግኙ።",
      "trust": "አሁንም የሆነ ነገር ትክክል ካልመሰለዎት አይመልሱ፤ ላኪውን ይፈልጉ።"
    },
    "account": {
      "platform": "መድረክ",
      "identifier": "የተጠቃሚ ስም፣ ሊንክ ወይም ስልክ ቁጥር",
      "identifierHint": "ለምሳሌ @abebe_1፣ t.me/abebe_1 ወይም 0911 22 33 44",
      "submit": "ፈልግ",
      "empty": "ለመፈለግ መለያ ያስገቡ።",
      "invalidPhone": "ትክክለኛ የኢትዮጵያ ስልክ ቁጥር ያስገቡ፤ ለምሳሌ 0911 22 33 44።",
      "searchingFor": "ለ{account} በ{platform} ላይ የተገኘ ውጤት",
      "resultOne": "1 ሰው ከዚህ መለያ አጠራጣሪ መልእክት እንደደረሰው ሪፖርት አድርጓል።",
      "resultMany": "{count} ሰዎች ከዚህ መለያ አጠራጣሪ መልእክት እንደደረሳቸው ሪፖርት አድርገዋል።",
      "lastReported": "መጨረሻ ሪፖርት የተደረገው፦ {date}",
      "commonTypes": "በብዛት የተዘገቡ ዓይነቶች",
      "neutralNote": "ሪፖርቶቹ ከSafeSignal ተጠቃሚዎች የመጡ ናቸው። ስለ መለያው የተረጋገጠ ፍርድ አይደሉም።",
      "noReports": "ለዚህ መለያ እስካሁን ሪፖርት የለም።",
      "noReportsNote": "ይህ መለያው ደህና ነው ማለት አይደለም። አጠራጣሪ ነገር ከላከልዎት ሌሎችን ለማስጠንቀቅ ሪፖርት ያድርጉ።",
      "reportButton": "ይህን መለያ ሪፖርት አድርግ"
    },
    "platforms": {
      "PHONE": "ስልክ / ኤስኤምኤስ",
      "OTHER": "ሌላ"
    },
    "report": {
      "title": "ይህን መለያ ሪፖርት ያድርጉ",
      "intro": "ሪፖርትዎ ማንነትዎን አይገልጽም። ሌሎች የሚያዩት አጠቃላይ የሪፖርት ብዛትን ብቻ ነው።",
      "evidence": "የደረሰዎትን መልእክት ይለጥፉ",
      "evidenceHint": "ግዴታ ነው። ሪፖርቱ እውነተኛ መሆኑን ለማረጋገጥ ይረዳል።",
      "evidenceShort": "እባክዎ መልእክቱን ይለጥፉ (ቢያንስ 10 ፊደላት)።",
      "category": "ምን ዓይነት መልእክት ነበር?",
      "share": "ሌሎች ተመሳሳይ መልእክቶችን እንዲያውቁ የመልእክቱን ጽሑፍ እንዲያዩ ፍቀድ",
      "confirm": "ይህ ሪፖርት እውነት መሆኑን አረጋግጣለሁ። ሐሰተኛ ሪፖርቶች ይሰረዛሉ።",
      "confirmRequired": "እባክዎ ሪፖርቱ እውነት መሆኑን ያረጋግጡ።",
      "submit": "ሪፖርት ላክ",
      "cancel": "ሰርዝ",
      "success": "እናመሰግናለን። ሪፖርትዎ ተጨምሯል።",
      "duplicate": "ይህን መለያ አስቀድመው ሪፖርት አድርገዋል።",
      "limit": "የዛሬውን የሪፖርት ገደብ ደርሰዋል። እባክዎ ነገ እንደገና ይሞክሩ።"
    }
  },
  emergency: {
    "demo": "የማሳያ ሁኔታ፦ የደህንነት ማረጋገጫዎች ገና ከአገልጋዩ ጋር አልተገናኙም፤ ስለዚህ እውነተኛ መልእክት አይላክም።",
    "pins": {
      "title": "የእርስዎ ፒኖች",
      "intro": "ደህና መሆንዎን በፒን ያረጋግጣሉ። ሁለት የተለያዩ ፒኖችን ይምረጡ (ከ4 እስከ 6 አሃዝ)።",
      "safe": "የደህንነት ፒን",
      "safeHint": "በእውነት ደህና ሲሆኑ ይህን ይጠቀሙ።",
      "duress": "የአደጋ ጊዜ ፒን",
      "duressHint": "አንድ ሰው በግድ እንዲያረጋግጡ ካስገደደዎት ይህን ያስገቡ። ማያ ገጹ ምንም ለውጥ አያሳይም፤ ነገር ግን የሚያምኑት ሰው በሚስጥር ይነገረዋል።",
      "enter": "ፒን",
      "repeat": "ፒኑን ይድገሙ",
      "save": "ፒኖቹን አስቀምጥ",
      "errorFormat": "ፒኖች ከ4 እስከ 6 አሃዝ መሆን አለባቸው።",
      "errorMatch": "የደገሙት ፒን አይመሳሰልም።",
      "errorSame": "የደህንነት ፒንና የአደጋ ጊዜ ፒን የተለያዩ መሆን አለባቸው።",
      "saved": "ፒኖቹ ተቀምጠዋል። ለማንም አያጋሩ።",
      "isSet": "ፒኖችዎ ተዘጋጅተዋል።",
      "change": "ፒኖችን ቀይር"
    },
    "contacts": {
      "title": "የሚያምኗቸው ሰዎች",
      "intro": "በሰዓቱ ደህና መሆንዎን ካላረጋገጡ ይህ ሰው ይነገረዋል። መጀመሪያ መቀበል አለበት።",
      "name": "ስም",
      "relationship": "ዝምድና (አማራጭ)",
      "relationshipPlaceholder": "ለምሳሌ እህት፣ ጓደኛ",
      "channel": "እንዴት እናሳውቀው?",
      "channels": {
        "SMS": "ኤስኤምኤስ",
        "TELEGRAM": "ቴሌግራም",
        "EMAIL": "ኢሜይል"
      },
      "phone": "ስልክ ቁጥር",
      "telegram": "የቴሌግራም ስም",
      "email": "የኢሜይል አድራሻ",
      "add": "ግብዣ ላክ",
      "addAnother": "የሚያምኑትን ሰው ያክሉ",
      "remove": "አስወግድ",
      "status": {
        "PENDING": "እስኪቀበል በመጠበቅ ላይ",
        "ACCEPTED": "ተቀብሏል"
      },
      "none": "እስካሁን የሚያምኑት ሰው አልተጨመረም።",
      "invited": "ለ{name} ግብዣ ልከናል። ለማረጋገጫ ከመምረጥዎ በፊት መቀበል አለበት።",
      "errorName": "ስም ያስገቡ።",
      "errorEmail": "ትክክለኛ ኢሜይል ያስገቡ።",
      "errorTelegram": "የቴሌግራም ስም ያስገቡ።"
    },
    "start": {
      "title": "የደህንነት ማረጋገጫ ይጀምሩ",
      "intro": "ደህና እንደሚሆኑ የሚጠብቁትን ጊዜ ይንገሩን። እስከዚያ ካላረጋገጡ የሚያምኑትን ሰው እናሳውቃለን።",
      "contact": "ማንን እናሳውቅ?",
      "noAccepted": "ማረጋገጫ ከመጀመርዎ በፊት የሚያምኑትን ሰው ያክሉ፤ እስኪቀበልም ይጠብቁ።",
      "needPins": "መጀመሪያ ፒኖችዎን ያዘጋጁ (ከታች)።",
      "duration": "በዚህ ጊዜ ውስጥ አረጋግጣለሁ",
      "minutes": "{n} ደቂቃ",
      "hour": "1 ሰዓት",
      "hours": "{n} ሰዓት",
      "grace": "ከማሳወቃችን በፊት ተጨማሪ ጊዜ",
      "message": "ለሚያምኑት ሰው ማስታወሻ (አማራጭ)",
      "messagePlaceholder": "ለምሳሌ ቦሌ አካባቢ ካፌ ውስጥ ከቴሌግራም ያገኘሁትን ሰው ልገናኝ ነው።",
      "location": "ካላረጋገጥኩ አካባቢዬን ለሚያምኑት ሰው አጋራ",
      "locationHint": "አካባቢዎ የሚላከው ማንቂያው ከተላከ ብቻ ነው።",
      "locationDenied": "ማረጋገጫው ተጀምሯል፤ ነገር ግን አካባቢዎን ማግኘት አልቻልንም። ያለ እሱም ይሠራል።",
      "submit": "ማረጋገጫ ጀምር"
    },
    "active": {
      "title": "ማረጋገጫ እየሄደ ነው",
      "until": "እስከ {time} ደህና መሆንዎን ያረጋግጡ።",
      "remaining": "የቀረው ጊዜ",
      "contactLabel": "የሚያምኑት ሰው፦ {name}",
      "overdueTitle": "ጊዜው አልፏል። ደህና ነዎት?",
      "overdueText": "አሁኑኑ ያረጋግጡ። በ{time} ውስጥ {name}ን እናሳውቃለን።",
      "alertedTitle": "{name}ን አሳውቀናል",
      "alertedText": "ደህና መሆንዎን እንዳላረጋገጡ ለሚያምኑት ሰው ተነግሯል። ደህና ከሆኑ በቀጥታ ያግኙት።",
      "pinLabel": "ፒንዎን ያስገቡ",
      "safeButton": "ደህና ነኝ",
      "extend": "15 ደቂቃ ጨምር",
      "cancel": "ማረጋገጫውን ሰርዝ",
      "wrongPin": "ፒኑ ትክክል አይደለም። እንደገና ይሞክሩ።",
      "confirmed": "ደህና መሆንዎ ተረጋግጧል። ይጠንቀቁ።",
      "cancelled": "ማረጋገጫው ተሰርዟል።",
      "newCheckin": "አዲስ ማረጋገጫ ጀምር"
    },
    "demoPanel": {
      "title": "የማሳያ መቆጣጠሪያዎች (ለአቀራረብ ብቻ)",
      "explain": "እነዚህ ቁልፎች አገልጋዩና የሚያምኑት ሰው የሚያደርጉትን ያስመስላሉ። በእውነተኛው መተግበሪያ ይወገዳሉ።",
      "accept": "{name} እንደተቀበለ አስመስል",
      "skip": "ወደ ገደቡ ሰዓት ዝለል",
      "skipGrace": "ተጨማሪውን ጊዜ ዝለል",
      "log": "የሚላኩ መልእክቶች",
      "logEmpty": "እስካሁን መልእክት የለም።",
      "reset": "ማሳያውን እንደገና አስጀምር"
    }
  },
  incidents: {
    "tabs": {
      "report": "ክስተት ሪፖርት ያድርጉ",
      "alerts": "የአካባቢ ማንቂያዎች",
      "evidence": "የማስረጃ ሪፖርት"
    },
    "demo": "የማሳያ መረጃ እየታየ ነው፤ የክስተቶች አገልጋይ ገና አልተገናኘም።",
    "categories": {
      "VERBAL_HARASSMENT": "የቃል ትንኮሳ ወይም ለከፋ",
      "PHYSICAL_HARASSMENT": "ያልተፈቀደ መነካካት",
      "FOLLOWED": "መከተል",
      "THEFT": "ስርቆት ወይም ዝርፊያ",
      "UNSAFE_TRANSPORT": "አደገኛ ታክሲ ወይም ጉዞ",
      "UNSAFE_PLACE": "አደገኛ ቦታ (ጨለማ፣ ገለልተኛ)",
      "ONLINE_MEETUP": "ከኦንላይን ካወቁት ሰው ጋር አደገኛ ቀጠሮ",
      "OTHER": "ሌላ"
    },
    "areas": {
      "ADDIS_KETEMA": "አዲስ ከተማ",
      "AKAKY_KALITI": "አቃቂ ቃሊቲ",
      "ARADA": "አራዳ",
      "BOLE": "ቦሌ",
      "GULELE": "ጉለሌ",
      "KIRKOS": "ቂርቆስ",
      "KOLFE_KERANIO": "ኮልፌ ቀራኒዮ",
      "LEMI_KURA": "ለሚ ኩራ",
      "LIDETA": "ልደታ",
      "NIFAS_SILK_LAFTO": "ንፋስ ስልክ ላፍቶ",
      "YEKA": "የካ"
    },
    "form": {
      "intro": "ስምዎ በፍጹም አይታይም። በስም-አልባ ማንቂያዎች የሚታየው አካባቢውና የክስተቱ ዓይነት ብቻ ነው።",
      "category": "ምን ተፈጠረ?",
      "when": "መቼ ተፈጠረ?",
      "area": "አካባቢ (ክፍለ ከተማ)",
      "landmark": "አቅራቢያ ያለ መለያ ቦታ (አማራጭ)",
      "landmarkPlaceholder": "ለምሳሌ ኤድና ሞል አጠገብ",
      "landmarkHint": "አጠቃላይ ያድርጉት። የቤት አድራሻ አያስገቡ።",
      "description": "የተፈጠረውን ይግለጹ",
      "descriptionHint": "ይህን የሚያዩት እርስዎ ብቻ ነዎት። ወደ ማስረጃ ሪፖርትዎ ይገባል።",
      "share": "በስም-አልባ የአካባቢ ማንቂያዎች ውስጥ አካትት",
      "shareHint": "ሌሎች የሚያዩት አካባቢውንና ዓይነቱን ብቻ ነው፤ ያውም አካባቢው 3 ወይም ከዚያ በላይ ሪፖርት ሲኖረው ብቻ።",
      "submit": "ሪፖርቱን አስቀምጥ",
      "errorDescription": "እባክዎ የተፈጠረውን ይግለጹ (ቢያንስ 10 ፊደላት)።",
      "errorWhen": "ወደፊት ያልሆነ ቀንና ሰዓት ይምረጡ።",
      "successTitle": "ሪፖርትዎ ተቀምጧል።",
      "successShared": "ለዚህ አካባቢ ስም-አልባ ማንቂያዎች ይቆጠራል። ሌሎችን ለመጠበቅ ስለረዱ እናመሰግናለን።",
      "successPrivate": "ግላዊ ነው፤ የሚያዩት እርስዎ ብቻ ነዎት።",
      "toReport": "የማስረጃ ሪፖርት ፍጠር",
      "another": "ሌላ ክስተት ሪፖርት አድርግ"
    },
    "alerts": {
      "area": "አካባቢ",
      "period": "ጊዜ",
      "lastDays": "ያለፉት {n} ቀናት",
      "notEnoughTitle": "በ{area} ለማሳየት በቂ ሪፖርት የለም",
      "notEnoughText": "ሪፖርት የሚያደርጉ ሰዎችን ለመጠበቅ፣ አንድን አካባቢ የምናሳየው ቢያንስ {min} ሪፖርቶች ሲኖሩት ብቻ ነው። ማንቂያ አለመኖሩ ሁልጊዜ አካባቢው ደህና ነው ማለት አይደለም።",
      "total": "ባለፉት {days} ቀናት በ{area} {count} ክስተቶች ሪፖርት ተደርገዋል",
      "byType": "በዓይነት",
      "busiest": "አብዛኞቹ ሪፖርቶች {time} ላይ ነበሩ።",
      "slots": {
        "morning": "ጠዋት",
        "afternoon": "ከሰዓት",
        "evening": "ምሽት",
        "night": "ሌሊት"
      },
      "privacyNote": "ከSafeSignal ተጠቃሚዎች የመጡ ስም-አልባ ሪፖርቶች። አካባቢዎች የሚታዩት ከ{min}+ ሪፖርቶች በኋላ ብቻ ነው፤ ትክክለኛ ቦታ በፍጹም አይታይም።"
    },
    "tips": {
      "title": "ሲወጡ የበለጠ ደህንነትዎን ለመጠበቅ",
      "share": "የት እንደሚሄዱ ለሚያምኑት ሰው ይንገሩ፤ ወይም የደህንነት ማረጋገጫ ያዘጋጁ።",
      "transport": "የተመዘገቡ ታክሲዎችን ወይም የጉዞ መተግበሪያዎችን ይጠቀሙ፤ የጉዞውን ዝርዝር ለጓደኛ ያጋሩ።",
      "meet": "ከኦንላይን ካወቁት ሰው ጋር ለመጀመሪያ ጊዜ ሲገናኙ ሰው በሚበዛበት ቦታ፣ ከተቻለም በቀን ይገናኙ።",
      "trust": "ቦታው ወይም ሰውየው ትክክል ካልመሰለዎት ይውጡ። ለማንም ማብራሪያ መስጠት አይጠበቅብዎትም።"
    },
    "report": {
      "title": "የእርስዎ የማስረጃ ሪፖርት",
      "intro": "የሚካተቱትን ክስተቶች ይምረጡ፤ ከዚያ ያውርዱ ወይም ያትሙ። ሪፖርቱ ቀን፣ ሰዓት፣ ቦታና የተፈጠረውን ይዘረዝራል፤ ለፖሊስ፣ ለትምህርት ቤት፣ ለሥራ ቦታ ወይም ለጠበቃ ለማሳየት ዝግጁ ነው።",
      "autoDelete": "የተቀመጡ ሪፖርቶችዎ ከ{days} ቀናት በኋላ በራስ-ሰር ይሰረዛሉ (በ«የእኔ መገለጫ» ይቀይሩት)።",
      "keepForever": "የተቀመጡ ሪፖርቶችዎ እርስዎ እስኪሰርዟቸው ይቆያሉ።",
      "name": "በሪፖርቱ ላይ ስምዎ (አማራጭ)",
      "nameHint": "ሪፖርቱ ስም-አልባ እንዲሆን ባዶ ይተዉት።",
      "notes": "ተጨማሪ ማስታወሻ (አማራጭ)",
      "download": "ሪፖርቱን አውርድ",
      "print": "አትም ወይም እንደ PDF አስቀምጥ",
      "selectOne": "ቢያንስ አንድ ክስተት ይምረጡ።",
      "delete": "ሰርዝ",
      "fingerprint": "የሪፖርቱ አሻራ (SHA-256)፦",
      "emptyTitle": "እስካሁን የተቀመጠ ክስተት የለም",
      "emptyText": "ሪፖርት የሚያደርጓቸው ክስተቶች የማስረጃ ሪፖርት እንዲፈጥሩ እዚህ ይቀመጣሉ።",
      "emptyAction": "ክስተት ሪፖርት ያድርጉ",
      "doc": {
        "title": "የSafeSignal የማስረጃ ሪፖርት",
        "generated": "የተዘጋጀው፦ {date}",
        "preparedBy": "ያዘጋጀው/ችው፦ {name}",
        "count": "የክስተቶች ብዛት፦ {count}",
        "when": "ቀንና ሰዓት",
        "where": "ቦታ",
        "recorded": "በSafeSignal የተመዘገበው",
        "what": "የተፈጠረው",
        "reference": "መለያ ቁጥር",
        "notes": "ተጨማሪ ማስታወሻዎች",
        "fingerprint": "የዚህ ሪፖርት አሻራ",
        "disclaimer": "ይህ ሪፖርት በተጠቃሚው በSafeSignal ውስጥ የተጻፈ ነው። መዝገቦቹ በተገለጹት ጊዜያት ተቀምጠዋል። ማንኛውም መዝገብ ከተቀየረ አሻራው ይለወጣል፤ ስለዚህ ሪፖርቱ አለመቀየሩን ለማረጋገጥ ያገለግላል።"
      }
    }
  },
  community: {
    "demo": "የማሳያ ልጥፎች እየታዩ ነው፤ የማህበረሰብ አገልጋይ ገና አልተገናኘም።",
    "all": "ሁሉም",
    "topics": {
      "SUPPORT": "ድጋፍ",
      "SAFETY_TIPS": "የደህንነት ምክሮች",
      "SCAM_ALERTS": "የማጭበርበር ማስጠንቀቂያ",
      "QUESTIONS": "ጥያቄዎች"
    },
    "emptyTitle": "እዚህ እስካሁን ልጥፍ የለም",
    "emptyText": "ጠቃሚ ነገር በማጋራት የመጀመሪያው ይሁኑ።",
    "time": {
      "minutes": "ከ{n} ደቂቃ በፊት",
      "hours": "ከ{n} ሰዓት በፊት",
      "days": "ከ{n} ቀን በፊት"
    },
    "post": {
      "warning": "ይህ ልጥፍ ስለ ከባድ ገጠመኝ ይናገራል።",
      "show": "ልጥፉን አሳይ",
      "support": "ከጎንሽ ነኝ",
      "replies": "ምላሾች ({n})",
      "report": "ሪፖርት",
      "reportWhy": "ይህን ልጥፍ ለምን ሪፖርት ያደርጋሉ?",
      "reportSend": "ለአወያዮች ላክ",
      "reported": "እናመሰግናለን። ልጥፉ ለእርስዎ ተደብቋል፤ አወያዮቻችን ይገመግሙታል።",
      "replyLabel": "ምላሽ ይጻፉ",
      "replyPlaceholder": "ደግ ምላሽ ይጻፉ…",
      "replySend": "ምላሽ ላክ"
    },
    "reasons": {
      "HARASSMENT": "ትንኮሳ ወይም ማሸማቀቅ",
      "PERSONAL_INFO": "የሰውን የግል መረጃ ያጋራል",
      "SPAM": "አይፈለጌ ወይም ማጭበርበር",
      "HARMFUL": "ጎጂ ወይም አደገኛ",
      "OTHER": "ሌላ"
    },
    "form": {
      "title": "ለማህበረሰቡ ያጋሩ",
      "topic": "ርዕስ",
      "body": "የእርስዎ ልጥፍ",
      "placeholder": "ገጠመኝ፣ ምክር ያጋሩ ወይም ጥያቄ ይጠይቁ…",
      "warning": "ይህ ልጥፍ ስለ ከባድ ነገር ይናገራል",
      "warningHint": "ሌሎች ማስጠንቀቂያ ያያሉ፤ ማንበብ አለማንበባቸውን ይመርጣሉ።",
      "postingAs": "በስም-አልባ እንደ {name} እየለጠፉ ነው",
      "submit": "ለጥፍ",
      "posted": "ልጥፍዎ ተጋርቷል። ሌሎችን ስለደገፉ እናመሰግናለን።",
      "errorShort": "እባክዎ ትንሽ ተጨማሪ ይጻፉ (ቢያንስ 10 ፊደላት)።",
      "errorPhone": "እባክዎ ስልክ ቁጥሮችን ያስወግዱ። ስለ አንድ ቁጥር ሌሎችን ለማስጠንቀቅ የመለያ ክትትልን ይጠቀሙ።",
      "errorHandle": "ማንም በይፋ እንዳይጠቀስ እባክዎ @የተጠቃሚ ስሞችን ያስወግዱ። ስለ አንድ መለያ ሌሎችን ለማስጠንቀቅ የመለያ ክትትልን ይጠቀሙ።",
      "useAccountWatch": "የመለያ ክትትልን ክፈት"
    },
    "identity": {
      "title": "እዚህ ማንነትዎ አይታወቅም",
      "text": "ሌሎች የሚያዩት ይህን የቅጽል ስም ብቻ ነው፤ ስምዎን፣ ስልክዎን ወይም መለያዎን በፍጹም አያዩም።",
      "change": "አዲስ የቅጽል ስም ውሰድ"
    },
    "rules": {
      "title": "የማህበረሰብ መመሪያዎች",
      "kind": "ደግ ይሁኑ። እዚህ ያለ ሁሉም ሰው የሆነ ነገር እያሳለፈ ነው።",
      "private": "የራስዎንም ሆነ የሌላ ሰውን የግል መረጃ አያጋሩ።",
      "noNames": "ሰዎችን በስም አይጥቀሱ ወይም አያሸማቅቁ። አጠራጣሪ መለያዎችን በመለያ ክትትል ሪፖርት ያድርጉ።",
      "help": "ልጥፎች ይወያያሉ። አደጋ ላይ ከሆኑ 991 (ፖሊስ) ይደውሉ።"
    }
  },
  account: {
    "signin": {
      "title": "ይግቡ",
      "signupTitle": "መለያ ይፍጠሩ",
      "optional": "መለያ አማራጭ ነው። አብዛኛው የSafeSignal ክፍል ያለ መለያ ይሠራል።",
      "username": "የተጠቃሚ ስም",
      "email": "ኢሜይል (አማራጭ)",
      "emailHint": "መለያዎን ለማስመለስ ብቻ ይውላል።",
      "password": "የይለፍ ቃል",
      "submit": "ግባ",
      "signupSubmit": "መለያ ፍጠር",
      "toSignup": "በምትኩ መለያ ይፍጠሩ",
      "toSignin": "መለያ አለኝ",
      "errorUsername": "የተጠቃሚ ስም ያስገቡ።",
      "errorEmail": "ትክክለኛ ኢሜይል ያስገቡ።",
      "errorPassword": "ለይለፍ ቃልዎ ቢያንስ 8 ፊደላት ይጠቀሙ።",
      "errorWrong": "የተጠቃሚ ስም ወይም የይለፍ ቃል ትክክል አይደለም።",
      "signedInTitle": "የእርስዎ መለያ",
      "signedInAs": "እንደ {name} ገብተዋል",
      "demoUser": "የማሳያ መለያ፦ የመግቢያ አገልጋዩ ገና አልተገናኘም።",
      "signOut": "ውጣ"
    },
    "prefs": {
      "title": "ምርጫዎች",
      "quickExit": "«በፍጥነት ውጣ» የሚወስደው ወደ",
      "quickExitHint": "በማያ ገጽዎ ላይ ተራ የሚመስል ገጽ ይምረጡ።",
      "exitOptions": {
        "weather": "የአየር ሁኔታ ፍለጋ",
        "news": "ቢቢሲ አማርኛ ዜና",
        "recipes": "የኢትዮጵያ ምግብ አዘገጃጀት"
      },
      "saved": "ተቀምጧል።"
    },
    "privacy": {
      "title": "የግላዊነት ምርጫዎች",
      "intro": "SafeSignal የሚያስቀምጠውን እርስዎ ይወስናሉ። በማንኛውም ጊዜ መቀየር ይችላሉ።",
      "shareIncidents": "የክስተት ሪፖርቶቼን በነባሪ በስም-አልባ የአካባቢ ማንቂያዎች አጋራ",
      "shareIncidentsHint": "ለእያንዳንዱ ሪፖርት አሁንም መምረጥ ይችላሉ።",
      "blur": "ስለ ከባድ ገጠመኞች የሚናገሩ ልጥፎችን ለማንበብ እስክመርጥ ደብቅ",
      "blurHint": "ማስጠንቀቂያ ለተደረገባቸው የማህበረሰብ ልጥፎች ይሠራል።",
      "autoDelete": "የተቀመጡ ሪፖርቶቼን በራስ-ሰር ሰርዝ",
      "autoDeleteHint": "ለማስረጃ ሪፖርት ላስቀመጧቸው ክስተቶች ይሠራል።",
      "afterDays": "ከ{n} ቀናት በኋላ",
      "never": "እኔ እስክሰርዛቸው አቆይ",
      "promiseTitle": "የግላዊነት ቃል ኪዳናችን",
      "promise": {
        "noSell": "መረጃዎን በፍጹም አንሸጥም ወይም አናጋራም።",
        "minimum": "የምንሰበስበው አንድ አገልግሎት እንዲሠራ የሚያስፈልገውን ብቻ ነው።",
        "device": "የመልእክት ፍተሻዎች በመሣሪያዎ ላይ ይሠራሉ፤ አይቀመጡም።",
        "anonymous": "የማህበረሰብ ልጥፎችና ሪፖርቶች ስም-አልባ ናቸው።",
        "delete": "ሁሉንም ነገር በማንኛውም ጊዜ እስከመጨረሻው መሰረዝ ይችላሉ።"
      }
    },
    "delete": {
      "title": "ሁሉንም መረጃዬን ሰርዝ",
      "text": "ይህ SafeSignal ለእርስዎ ያስቀመጠውን ሁሉ እስከመጨረሻው ይሰርዛል፦",
      "items": {
        "reports": "የክስተት ሪፖርቶችና ማስረጃዎች",
        "contacts": "የሚያምኗቸው ሰዎች፣ ፒኖችና ማረጋገጫዎች",
        "community": "የማህበረሰብ የቅጽል ስምዎ",
        "settings": "መለያዎና ቅንብሮችዎ"
      },
      "warning": "ይህ ሊቀለበስ አይችልም። በስም-አልባ ድምሮች ውስጥ የተቆጠሩ ሪፖርቶች እንደተቆጠሩ ይቆያሉ፤ ነገር ግን ከእርስዎ ጋር የሚያገናኛቸው ነገር የለም።",
      "word": "ሰርዝ",
      "confirm": "ለማረጋገጥ {word} ብለው ይጻፉ",
      "errorWord": "ለማረጋገጥ {word} ብለው ይጻፉ።",
      "submit": "ሁሉንም እስከመጨረሻው ሰርዝ",
      "doneTitle": "ሁሉም መረጃዎ ተሰርዟል።",
      "doneText": "SafeSignal በዚህ መሣሪያም ሆነ በመለያዎ ላይ ምንም መረጃዎን አልያዘም።"
    }
  },
  placeholder: {
    text: "ይህ ገጽ በ{module} ቡድን እየተሠራ ነው።",
  },
  footer: {
    privacy: "SafeSignal ያለ ፈቃድዎ መረጃዎን ለማንም አያጋራም።",
    rights: "በSafeSignal ቡድን ለሃካቶን የተሠራ።",
  },
  notFound: {
    title: "ገጹ አልተገኘም",
    text: "የሚፈልጉት ገጽ የለም።",
    back: "ወደ መነሻ ይሂዱ",
  },
};

const ti = {
  app: {
    name: "SafeSignal",
    tagline: "ውሕስነት ኣብ መስመር ላዕሊ፣ ብብሕትኹም፣ ብቋንቋኹም",
  },
  nav: {
    home: "መእተዊ",
    analyzer: "ምክትታል ሕሳብ",
    incidents: "ፍጻመታት",
    emergency: "ምርግጋጽ ውሕስነት",
    community: "ማሕበረሰብ",
    account: "ናተይ ገጽ",
    openMenu: "ዝርዝር ክፈት",
    closeMenu: "ዝርዝር ዕጸው",
    main: "ቀንዲ መሰሻ",
    skip: "ናብ ትሕዝቶ ሕለፉ",
  },
  lang: {
    label: "ቋንቋ",
  },
  quickExit: {
    button: "ቅልጡፍ ምውጻእ",
    hint: "ነዚ ገጽ ብቕጽበት ንምግዳፍ Esc ክልተ ግዜ ጠውቑ",
  },
  common: {
    loading: "ይጽዓን ኣሎ…",
    retry: "ደጊምኩም ፈትኑ",
    error: "ጸገም ኣጋጢሙ። በጃኹም ደጊምኩም ፈትኑ።",
    comingSoon: "ኣብ ቀረባ እዋን",
  },
  home: {
    eyebrow: "ውሑስ። ብሕታዊ። ናትኩም።",
    title: "ኣብ መስመር ላዕሊ ውሑሳት ኩኑ፣ ብብሕትኹምን ብቋንቋኹምን",
    subtitle:
      "ኣጠራጣሪ መልእኽትታትን ሕሳባትን ፈትሹ፣ ንኻልኦት ኣጠንቅቑ፣ ሓገዝ ምስ ዘድልየኩም እትኣምንዎ ሰብ ክፈልጥ ግበሩ።",
    ctaPrimary: "መልእኽቲ ወይ ሕሳብ ፈትሹ",
    ctaSecondary: "ምርግጋጽ ውሕስነት ኣዳልዉ",
    pillarsTitle: "SafeSignal ከመይ ይሕልወኩም",
    pillars: {
      detect: {
        title: "ለልዩ",
        text: "መልእኽቲ ምፍርራሕ ወይ ምትላል እንተኾይኑ ፈትሹ፤ ካልኦት ነቲ ሕሳብ ሪፖርት ገይሮምዎ እንተኾይኖም ርኣዩ።",
        link: "ምክትታል ሕሳብ ክፈት",
      },
      report: {
        title: "ሪፖርት ግበሩ",
        text: "ዘጋጠመን ቦታኡን መዝግቡ፣ ካልኦት ኣብቲ ከባቢ ጥንቁቓት ምእንቲ ክኾኑ።",
        link: "ፍጻመ ሪፖርት ግበሩ",
      },
      protect: {
        title: "ተሓለዉ",
        text: "ምርግጋጽ ውሕስነት ኣዳልዉ። ብግዜኡ ደሓን ምዃንኩም እንተዘየረጋገጽኩም፣ እትኣምንዎ ሰብ ይሕበሮ።",
        link: "ምርግጋጽ ኣዳልዉ",
      },
      connect: {
        title: "ተራኸቡ",
        text: "ተመክሮኹም ኣካፍሉ፣ ኣብ ዝተቖጻጸረን ስምኩም ዘይቃላዕን ማሕበረሰብ ንሓድሕድኩም ተሓጋገዙ።",
        link: "ነቲ ማሕበረሰብ በጽሑ",
      },
    },
    privacyTitle: "ብሕትኹም ቅድሚ ኩሉ",
    privacy: {
      choose: "ዝዕቀብ ንስኹም ትመርጹ። ብዘይ ፍቓድኩም ዝዕቀብ የለን።",
      device: "ትንተና መልእኽቲ ኣብ መሳርሒኹም ንክሰርሕ እዩ ተዳልዩ።",
      delete: "ሓበሬታኹም ኣብ ዝኾነ ግዜ ንሓዋሩ ደምስሱ።",
      exit: "ብቕጽበት ንምውጻእ Esc ክልተ ግዜ ጠውቑ ወይ «ቅልጡፍ ምውጻእ» ጠውቑ።",
    },
    dangerTitle: "ሕጂ ኣብ ሓደጋ ዲኹም?",
    dangerText: "SafeSignal ናይ ህጹጽ ረድኤት ኣገልግሎት ኣይኮነን። ብቕጽበት ፖሊስ ወይ ናይ ከባቢ ህጹጽ ረድኤት ርኸቡ።",
    numbers: { police: "ፖሊስ", ambulance: "ኣምቡላንስ", fire: "ሓዊ" },
  },
  modules: {
    analyzer: {
      title: "ምክትታል ሕሳብን መርመሪ መልእኽትን",
      subtitle: "ኣጠራጣሪ መልእኽቲ ፈትሹ ወይ ሕሳብ ድለዩ።",
    },
    incidents: {
      title: "ሪፖርት ፍጻመን መጠንቀቕታ ውሕስነትን",
      subtitle: "ዘጋጠመ ሪፖርት ግበሩ፤ መጠንቀቕታታት ከባቢ ርኣዩ።",
    },
    emergency: {
      title: "ናይ ህጹጽ ግዜ ተራኸብትን ምርግጋጽ ውሕስነትን",
      subtitle: "እትኣምንዎ ሰብ ምረጹን ምርግጋጽ ውሕስነት ኣዳልዉን።",
    },
    community: {
      title: "ማሕበረሰብ",
      subtitle: "ንምክፋልን ንምትሕግጋዝን ውሑስን ዝተቖጻጸረን ቦታ።",
    },
    auth: {
      title: "ምእታው፣ ምርጫታትን ፍቓድን",
      subtitle: "ሕሳብኩም፣ ቋንቋኹምን ምርጫታት ብሕትኹምን ኣመሓድሩ።",
    },
  },
  analyzer: {
    "tabs": {
      "message": "መልእኽቲ ፈትሹ",
      "account": "ሕሳብ ድለዩ"
    },
    "demo": "ናይ ኣብነት ሓበሬታ ይርአ ኣሎ፤ ኣገልጋሊ ምክትታል ሕሳብ ገና ኣይተራኸበን።",
    "message": {
      "label": "ዝበጽሓኩም መልእኽቲ ለጥፉ",
      "placeholder": "ነቲ መልእኽቲ ኣብዚ ለጥፉ…",
      "hint": "ኣብ መሳርሒኹም ይፍተሽ። እቲ መልእኽቲ ናብ ዝኾነ ቦታ ኣይለኣኽን።",
      "submit": "መልእኽቲ ፈትሽ",
      "clear": "ኣጽሪ",
      "empty": "መጀመርታ መልእኽቲ ለጥፉ።"
    },
    "result": {
      "title": "ውጽኢት",
      "level": {
        "low": "ትሑት ሓደጋ",
        "medium": "ማእከላይ ሓደጋ",
        "high": "ልዑል ሓደጋ"
      },
      "score": "ነጥቢ ሓደጋ፦ {score} ካብ 100",
      "found": "ዝረኸብናዮ",
      "matched": "ስግኣት ዘለዓዓሉ ቃላትን ሊንክታትን",
      "none": "ልሙዳት ምልክታት መጠንቀቕታ ኣይረኸብናን። እዚ እቲ መልእኽቲ ውሑስ ምዃኑ ኣየረጋግጽን፤ ስምዒትኩም እመኑ።",
      "lookupSender": "ሕሳብ ሰዳዲ ድለዩ",
      "lookupNumber": "{phone} ድለዩ",
      "privacy": "ኣብ መሳርሒኹም ተፈቲሹ። ዝተዓቀበ የለን።",
      "disclaimer": "እዚ ኣውቶማቲክ ምርመራ እዩ፤ ክጋገ ይኽእል።"
    },
    "categories": {
      "THREAT": {
        "title": "ምፍርራሕ ዓመጽ",
        "text": "እቲ መልእኽቲ ንዓኹም ወይ ንቐረባኹም ክጎድእ ይፈራርሕ።"
      },
      "BLACKMAIL": {
        "title": "ምግዳድ ብምፍርራሕ",
        "text": "ገለ እንተዘይገበርኩም ብሕታዊ ስእልታት ወይ ሓበሬታ ከካፍል ይፈራርሕ።"
      },
      "STALKING": {
        "title": "ምክትታል",
        "text": "ሰዳዲ ኣበይ ከም ዘለኹም ከም ዝፈልጥ ወይ ከም ዝከታተለኩም ይገልጽ።"
      },
      "HARASSMENT": {
        "title": "ምጽቃጥ ወይ ጸርፊ",
        "text": "እቲ መልእኽቲ ዘዋርድ ወይ ዝጸርፍ ቋንቋ ኣለዎ።"
      },
      "SCAM": {
        "title": "ምትላል ገንዘብ",
        "text": "እቲ መልእኽቲ ገንዘብ ይሓትት ወይ ሽልማትን ቅልጡፍ መኽሰብን ቃል ይኣቱ።"
      },
      "PHISHING": {
        "title": "ምትላል ሓበሬታ",
        "text": "እቲ መልእኽቲ ኮድ ወይ ፓስዎርድ ይሓትት፣ ወይ ሊንክ ክትጥውቑ ይደሊ።"
      },
      "URGENCY": {
        "title": "ብቕልጡፍ ንኽትውስኑ ጸቕጢ",
        "text": "እቲ መልእኽቲ ብቕጽበት ክትውስኑ ይደፍእ፤ እዚ ልሙድ ሜላ ምትላል እዩ።"
      },
      "OTHER": {
        "title": "ካልእ",
        "text": "ካልእ ዓይነት ኣጠራጣሪ መልእኽቲ።"
      }
    },
    "advice": {
      "title": "ክትገብርዎ እትኽእሉ",
      "noReply": "ኣይትመልሱ፤ ገንዘብ፣ ኮድ ወይ ስእሊ ፈጺምኩም ኣይትስደዱ።",
      "save": "ስክሪንሾት ኣልዕሉ፤ ነቲ መልእኽቲ ከም መረጋገጺ ዓቕቡ።",
      "block": "መረጋገጺ ምስ ዓቘብኩም ነቲ ሰዳዲ ዕገትዎ።",
      "checkin": "ምስ እትኣምንዎ ሰብ ምርግጋጽ ውሕስነት ኣዳልዉ።",
      "police": "ኣብ ሓደጋ ከም ዘለኹም እንተተሰሚዑኩም ፖሊስ ርኸቡ።",
      "trust": "ገና ገለ ነገር ቅኑዕ እንተዘይመሲሉኩም ኣይትመልሱ፤ ነቲ ሰዳዲ ድለዩ።"
    },
    "account": {
      "platform": "መድረኽ",
      "identifier": "ስም ተጠቃሚ፣ ሊንክ ወይ ቁጽሪ ተሌፎን",
      "identifierHint": "ንኣብነት @abebe_1፣ t.me/abebe_1 ወይ 0911 22 33 44",
      "submit": "ድለ",
      "empty": "ንምድላይ ሕሳብ ኣእትዉ።",
      "invalidPhone": "ቅኑዕ ቁጽሪ ተሌፎን ኢትዮጵያ ኣእትዉ፤ ንኣብነት 0911 22 33 44።",
      "searchingFor": "ውጽኢት ን{account} ኣብ {platform}",
      "resultOne": "1 ሰብ ካብዚ ሕሳብ ኣጠራጣሪ መልእኽቲ ከም ዝበጽሖ ሪፖርት ገይሩ።",
      "resultMany": "{count} ሰባት ካብዚ ሕሳብ ኣጠራጣሪ መልእኽቲ ከም ዝበጽሖም ሪፖርት ገይሮም።",
      "lastReported": "ናይ መወዳእታ ሪፖርት፦ {date}",
      "commonTypes": "ብብዝሒ ዝተጸብጸቡ ዓይነታት",
      "neutralNote": "እቲ ሪፖርታት ካብ ተጠቀምቲ SafeSignal እዩ። ብዛዕባ እቲ ሕሳብ ዝተረጋገጸ ፍርዲ ኣይኮነን።",
      "noReports": "ንዚ ሕሳብ ክሳብ ሕጂ ሪፖርት የለን።",
      "noReportsNote": "እዚ እቲ ሕሳብ ውሑስ እዩ ማለት ኣይኮነን። ኣጠራጣሪ ነገር እንተሰዲዱልኩም ንኻልኦት ንምጥንቃቕ ሪፖርት ግበሩ።",
      "reportButton": "ነዚ ሕሳብ ሪፖርት ግበር"
    },
    "platforms": {
      "PHONE": "ተሌፎን / ኤስኤምኤስ",
      "OTHER": "ካልእ"
    },
    "report": {
      "title": "ነዚ ሕሳብ ሪፖርት ግበሩ",
      "intro": "ሪፖርትኩም መንነትኩም ኣይገልጽን። ካልኦት ዝርእዩዎ ጠቕላላ ብዝሒ ሪፖርታት ጥራይ እዩ።",
      "evidence": "ዝበጽሓኩም መልእኽቲ ለጥፉ",
      "evidenceHint": "ግዴታ እዩ። እቲ ሪፖርት ሓቂ ምዃኑ ንምርግጋጽ ይሕግዝ።",
      "evidenceShort": "በጃኹም ነቲ መልእኽቲ ለጥፉ (እንተወሓደ 10 ፊደላት)።",
      "category": "እንታይ ዓይነት መልእኽቲ ነይሩ?",
      "share": "ካልኦት ተመሳሳሊ መልእኽትታት ምእንቲ ክፈልጡ ጽሑፍ እቲ መልእኽቲ ክርእዩ ፍቐድ",
      "confirm": "እዚ ሪፖርት ሓቂ ምዃኑ የረጋግጽ። ሓሶት ሪፖርታት ይእለዩ።",
      "confirmRequired": "በጃኹም እቲ ሪፖርት ሓቂ ምዃኑ ኣረጋግጹ።",
      "submit": "ሪፖርት ስደድ",
      "cancel": "ሰርዝ",
      "success": "የቐንየልና። ሪፖርትኩም ተወሲኹ።",
      "duplicate": "ነዚ ሕሳብ ቅድሚ ሕጂ ሪፖርት ገይርኩምዎ ኢኹም።",
      "limit": "ናይ ሎሚ ደረት ሪፖርት በጺሕኩም። በጃኹም ጽባሕ ደጊምኩም ፈትኑ።"
    }
  },
  emergency: {
    "demo": "ናይ ኣብነት ኩነታት፦ ምርግጋጽ ውሕስነት ገና ምስ ኣገልጋሊ ኣይተራኸበን፤ ስለዚ ሓቀኛ መልእኽቲ ኣይለኣኽን።",
    "pins": {
      "title": "ፒናትኩም",
      "intro": "ደሓን ምዃንኩም ብፒን ተረጋግጹ። ክልተ ዝተፈላለዩ ፒናት ምረጹ (ካብ 4 ክሳብ 6 ኣሃዝ)።",
      "safe": "ፒን ውሕስነት",
      "safeHint": "ብሓቂ ደሓን ምስ ዝኾንኩም እዚ ተጠቐሙ።",
      "duress": "ፒን ህጹጽ ግዜ",
      "duressHint": "ሓደ ሰብ ብግዲ ከተረጋግጹ እንተገዲዱኩም እዚ ኣእትዉ። እቲ ስክሪን ፍጹም ተመሳሳሊ እዩ፤ እትኣምንዎ ሰብ ግን ብሕቡእ ይሕበሮ።",
      "enter": "ፒን",
      "repeat": "ፒን ድገሙ",
      "save": "ፒናት ዓቅብ",
      "errorFormat": "ፒናት ካብ 4 ክሳብ 6 ኣሃዝ ክኾኑ ኣለዎም።",
      "errorMatch": "ዝደገምኩምዎ ፒን ኣይሰማማዕን።",
      "errorSame": "ፒን ውሕስነትን ፒን ህጹጽ ግዜን ዝተፈላለዩ ክኾኑ ኣለዎም።",
      "saved": "ፒናት ተዓቂቦም። ንማንም ኣይተካፍሉ።",
      "isSet": "ፒናትኩም ተዳልዮም።",
      "change": "ፒናት ቀይር"
    },
    "contacts": {
      "title": "እትኣምንዎም ሰባት",
      "intro": "ብግዜኡ ደሓን ምዃንኩም እንተዘየረጋገጽኩም እዚ ሰብ ይሕበሮ። ቅድም ክቕበል ኣለዎ።",
      "name": "ስም",
      "relationship": "ዝምድና (ኣማራጺ)",
      "relationshipPlaceholder": "ንኣብነት ሓፍቲ፣ ዓርኪ",
      "channel": "ብኸመይ ነፍልጦ?",
      "channels": {
        "SMS": "ኤስኤምኤስ",
        "TELEGRAM": "ተሌግራም",
        "EMAIL": "ኢመይል"
      },
      "phone": "ቁጽሪ ተሌፎን",
      "telegram": "ስም ተሌግራም",
      "email": "ኣድራሻ ኢመይል",
      "add": "ዕድመ ስደድ",
      "addAnother": "እትኣምንዎ ሰብ ወስኹ",
      "remove": "ኣወግድ",
      "status": {
        "PENDING": "ክሳብ ዝቕበል ይጽበ ኣሎ",
        "ACCEPTED": "ተቐቢሉ"
      },
      "none": "ክሳብ ሕጂ እትኣምንዎ ሰብ ኣይተወሰኸን።",
      "invited": "ን{name} ዕድመ ሰዲድና። ንምርግጋጽ ቅድሚ ምምራጽኩም ክቕበል ኣለዎ።",
      "errorName": "ስም ኣእትዉ።",
      "errorEmail": "ቅኑዕ ኢመይል ኣእትዉ።",
      "errorTelegram": "ስም ተሌግራም ኣእትዉ።"
    },
    "start": {
      "title": "ምርግጋጽ ውሕስነት ጀምሩ",
      "intro": "መዓስ ደሓን ክትኮኑ ከም እትጽበዩ ንገሩና። ክሳብ ሽዑ እንተዘየረጋገጽኩም ንእትኣምንዎ ሰብ ነፍልጦ።",
      "contact": "መን ነፍልጥ?",
      "noAccepted": "ቅድሚ ምርግጋጽ ምጅማርኩም እትኣምንዎ ሰብ ወስኹ፤ ክሳብ ዝቕበል ድማ ተጸበዩ።",
      "needPins": "ቅድም ፒናትኩም ኣዳልዉ (ኣብ ታሕቲ)።",
      "duration": "ኣብዚ ግዜ ውሽጢ ከረጋግጽ እየ",
      "minutes": "{n} ደቒቕ",
      "hour": "1 ሰዓት",
      "hours": "{n} ሰዓት",
      "grace": "ቅድሚ ምፍላጥና ተወሳኺ ግዜ",
      "message": "መዘኻኸሪ ንእትኣምንዎ ሰብ (ኣማራጺ)",
      "messagePlaceholder": "ንኣብነት ኣብ ጥቓ ቦሌ ኣብ ካፈ ምስ ካብ ተሌግራም ዝፈለጥክዎ ሰብ ክራኸብ እየ።",
      "location": "እንተዘየረጋገጽኩ ቦታይ ንእትኣምኖ ሰብ ኣካፍል",
      "locationHint": "ቦታኹም ዝለኣኽ መጠንቀቕታ እንተተሰዲዱ ጥራይ እዩ።",
      "locationDenied": "ምርግጋጽ ተጀሚሩ፤ ግን ቦታኹም ክንረክብ ኣይከኣልናን። ብዘይኡ'ውን ይሰርሕ።",
      "submit": "ምርግጋጽ ጀምር"
    },
    "active": {
      "title": "ምርግጋጽ ይቕጽል ኣሎ",
      "until": "ክሳብ {time} ደሓን ምዃንኩም ኣረጋግጹ።",
      "remaining": "ዝተረፈ ግዜ",
      "contactLabel": "እትኣምንዎ ሰብ፦ {name}",
      "overdueTitle": "ግዜ ሓሊፉ። ደሓን ዲኹም?",
      "overdueText": "ሕጂ ኣረጋግጹ። ኣብ {time} ውሽጢ ን{name} ክንሕብሮ ኢና።",
      "alertedTitle": "ን{name} ሓቢርናዮ",
      "alertedText": "ደሓን ምዃንኩም ከም ዘየረጋገጽኩም ንእትኣምንዎ ሰብ ተነጊሩ። ደሓን እንተዄንኩም ብቐጥታ ርኸብዎ።",
      "pinLabel": "ፒንኩም ኣእትዉ",
      "safeButton": "ደሓን እየ",
      "extend": "15 ደቒቕ ወስኽ",
      "cancel": "ምርግጋጽ ሰርዝ",
      "wrongPin": "እቲ ፒን ቅኑዕ ኣይኮነን። ደጊምኩም ፈትኑ።",
      "confirmed": "ደሓን ምዃንኩም ተረጋጊጹ። ተጠንቀቑ።",
      "cancelled": "ምርግጋጽ ተሰሪዙ።",
      "newCheckin": "ሓድሽ ምርግጋጽ ጀምር"
    },
    "demoPanel": {
      "title": "መቆጻጸሪ ኣብነት (ንምቕራብ ጥራይ)",
      "explain": "እዞም መጠወቕታት ኣገልጋልን እትኣምንዎ ሰብን ዝገብርዎ የምስሉ። ኣብ ሓቀኛ መተግበሪ ይእለዩ።",
      "accept": "{name} ከም ዝተቐበለ ኣምስል",
      "skip": "ናብ ናይ መወዳእታ ሰዓት ሕለፍ",
      "skipGrace": "ተወሳኺ ግዜ ሕለፍ",
      "log": "ዝለኣኹ መልእኽትታት",
      "logEmpty": "ክሳብ ሕጂ መልእኽቲ የለን።",
      "reset": "ኣብነት ዳግማይ ጀምር"
    }
  },
  incidents: {
    "tabs": {
      "report": "ፍጻመ ሪፖርት ግበሩ",
      "alerts": "መጠንቀቕታ ከባቢ",
      "evidence": "ሪፖርት መረጋገጺ"
    },
    "demo": "ናይ ኣብነት ሓበሬታ ይርአ ኣሎ፤ ኣገልጋሊ ፍጻመታት ገና ኣይተራኸበን።",
    "categories": {
      "VERBAL_HARASSMENT": "ብቓል ምጽቃጥ",
      "PHYSICAL_HARASSMENT": "ዘይተፈቕደ ምትንካፍ",
      "FOLLOWED": "ምስዓብ",
      "THEFT": "ስርቂ ወይ ዝምታ",
      "UNSAFE_TRANSPORT": "ሓደገኛ ታክሲ ወይ ጉዕዞ",
      "UNSAFE_PLACE": "ሓደገኛ ቦታ (ጸልማት፣ ፍሉይ)",
      "ONLINE_MEETUP": "ምስ ካብ ኦንላይን ዝፈለጥኩምዎ ሰብ ሓደገኛ ርክብ",
      "OTHER": "ካልእ"
    },
    "areas": {
      "ADDIS_KETEMA": "አዲስ ከተማ",
      "AKAKY_KALITI": "አቃቂ ቃሊቲ",
      "ARADA": "አራዳ",
      "BOLE": "ቦሌ",
      "GULELE": "ጉለሌ",
      "KIRKOS": "ቂርቆስ",
      "KOLFE_KERANIO": "ኮልፌ ቀራኒዮ",
      "LEMI_KURA": "ለሚ ኩራ",
      "LIDETA": "ልደታ",
      "NIFAS_SILK_LAFTO": "ንፋስ ስልክ ላፍቶ",
      "YEKA": "የካ"
    },
    "form": {
      "intro": "ስምኩም ፈጺሙ ኣይርአን። ኣብ ስም-ኣልቦ መጠንቀቕታታት ዝርአ ከባቢን ዓይነት ፍጻመን ጥራይ እዩ።",
      "category": "እንታይ ኣጋጠመ?",
      "when": "መዓስ ኣጋጠመ?",
      "area": "ከባቢ (ክፍለ ከተማ)",
      "landmark": "ኣብ ጥቓ ዘሎ ፍሉጥ ቦታ (ኣማራጺ)",
      "landmarkPlaceholder": "ንኣብነት ኣብ ጥቓ ኤድና ሞል",
      "landmarkHint": "ሓፈሻዊ ግበርዎ። ኣድራሻ ገዛ ኣይተእትዉ።",
      "description": "ዘጋጠመ ግለጹ",
      "descriptionHint": "እዚ ንስኹም ጥራይ ኢኹም እትርእይዎ። ናብ ሪፖርት መረጋገጺኹም ይኣቱ።",
      "share": "ኣብ ስም-ኣልቦ መጠንቀቕታ ከባቢ ኣካትት",
      "shareHint": "ካልኦት ዝርእዩ ከባቢን ዓይነትን ጥራይ እዩ፤ ከባቢ 3 ወይ ልዕሊኡ ሪፖርታት ምስ ዝህልዎ ጥራይ።",
      "submit": "ሪፖርት ዓቅብ",
      "errorDescription": "በጃኹም ዘጋጠመ ግለጹ (እንተወሓደ 10 ፊደላት)።",
      "errorWhen": "ኣብ መጻኢ ዘይኮነ ዕለትን ሰዓትን ምረጹ።",
      "successTitle": "ሪፖርትኩም ተዓቂቡ።",
      "successShared": "ንስም-ኣልቦ መጠንቀቕታታት እዚ ከባቢ ክቑጸር እዩ። ንኻልኦት ንምሕላው ስለ ዝሓገዝኩም የቐንየልና።",
      "successPrivate": "ብሕታዊ እዩ፤ ንስኹም ጥራይ ኢኹም እትርእይዎ።",
      "toReport": "ሪፖርት መረጋገጺ ፍጠር",
      "another": "ካልእ ፍጻመ ሪፖርት ግበር"
    },
    "alerts": {
      "area": "ከባቢ",
      "period": "ግዜ",
      "lastDays": "ዝሓለፉ {n} መዓልታት",
      "notEnoughTitle": "ኣብ {area} ንምርኣይ እኹል ሪፖርት የለን",
      "notEnoughText": "ሪፖርት ዝገብሩ ሰባት ንምሕላው፣ ሓደ ከባቢ እንተወሓደ {min} ሪፖርታት ምስ ዝህልዎ ጥራይ ኢና ነርእዮ። መጠንቀቕታ ዘይምህላው ኩሉ ግዜ እቲ ከባቢ ውሑስ እዩ ማለት ኣይኮነን።",
      "total": "ኣብ ዝሓለፉ {days} መዓልታት ኣብ {area} {count} ፍጻመታት ሪፖርት ተገይሮም",
      "byType": "ብዓይነት",
      "busiest": "መብዛሕትኦም ሪፖርታት ኣብ {time} እዮም።",
      "slots": {
        "morning": "ንግሆ",
        "afternoon": "ድሕሪ ቀትሪ",
        "evening": "ምሸት",
        "night": "ለይቲ"
      },
      "privacyNote": "ካብ ተጠቀምቲ SafeSignal ዝመጹ ስም-ኣልቦ ሪፖርታት። ከባብታት ድሕሪ {min}+ ሪፖርታት ጥራይ ይርአዩ፤ ልክዕ ቦታ ፈጺሙ ኣይርአን።"
    },
    "tips": {
      "title": "ክትወጹ ከለኹም ዝያዳ ውሑሳት ንምዃን",
      "share": "ናበይ ከም እትኸዱ ንእትኣምንዎ ሰብ ንገሩ፤ ወይ ምርግጋጽ ውሕስነት ኣዳልዉ።",
      "transport": "ዝተመዝገቡ ታክሲታት ወይ መተግበሪታት ጉዕዞ ተጠቐሙ፤ ዝርዝር ጉዕዞ ንዓርኪ ኣካፍሉ።",
      "meet": "ምስ ካብ ኦንላይን ዝፈለጥኩምዎ ሰብ ንመጀመርታ ግዜ ኣብ ብዙሕ ሰብ ዘለዎ ቦታ፣ እንተተኻኢሉ ብመዓልቲ ተራኸቡ።",
      "trust": "ቦታ ወይ ሰብ ቅኑዕ እንተዘይመሲሉኩም ውጹ። ንማንም መብርሂ ክትህቡ ኣይግድነትን።"
    },
    "report": {
      "title": "ሪፖርት መረጋገጺኹም",
      "intro": "ዝካተቱ ፍጻመታት ምረጹ፤ ድሕሪኡ ኣውርዱ ወይ ሕተሙ። እቲ ሪፖርት ዕለት፣ ሰዓት፣ ቦታን ዘጋጠመን ይዝርዝር፤ ንፖሊስ፣ ቤት ትምህርቲ፣ ቦታ ስራሕ ወይ ጠበቓ ንምርኣይ ድሉው እዩ።",
      "autoDelete": "ዝተዓቀቡ ሪፖርታትኩም ድሕሪ {days} መዓልታት ብኣውቶማቲክ ይድምሰሱ (ኣብ «ናተይ ገጽ» ቀይሩ)።",
      "keepForever": "ዝተዓቀቡ ሪፖርታትኩም ክሳብ እትድምስስዎም ይጸንሑ።",
      "name": "ስምኩም ኣብ ሪፖርት (ኣማራጺ)",
      "nameHint": "እቲ ሪፖርት ስም-ኣልቦ ንክኸውን ባዶ ግደፍዎ።",
      "notes": "ተወሳኺ መዘኻኸሪ (ኣማራጺ)",
      "download": "ሪፖርት ኣውርድ",
      "print": "ሕተም ወይ ከም PDF ዓቅብ",
      "selectOne": "እንተወሓደ ሓደ ፍጻመ ምረጹ።",
      "delete": "ደምስስ",
      "fingerprint": "ኣሻራ ሪፖርት (SHA-256)፦",
      "emptyTitle": "ክሳብ ሕጂ ዝተዓቀበ ፍጻመ የለን",
      "emptyText": "ሪፖርት እትገብርዎም ፍጻመታት ሪፖርት መረጋገጺ ክትፈጥሩ ኣብዚ ይዕቀቡ።",
      "emptyAction": "ፍጻመ ሪፖርት ግበሩ",
      "doc": {
        "title": "ሪፖርት መረጋገጺ SafeSignal",
        "generated": "ዝተዳለወሉ፦ {date}",
        "preparedBy": "ዘዳለወ/ት፦ {name}",
        "count": "ብዝሒ ፍጻመታት፦ {count}",
        "when": "ዕለትን ሰዓትን",
        "where": "ቦታ",
        "recorded": "ኣብ SafeSignal ዝተመዝገበሉ",
        "what": "ዘጋጠመ",
        "reference": "መወከሲ ቁጽሪ",
        "notes": "ተወሳኺ መዘኻኸሪታት",
        "fingerprint": "ኣሻራ እዚ ሪፖርት",
        "disclaimer": "እዚ ሪፖርት ብተጠቃሚ ኣብ SafeSignal ዝተጻሕፈ እዩ። መዛግብቲ ኣብቲ ዝተገልጸ ግዜ ተዓቂቦም። ዝኾነ መዝገብ እንተተቐይሩ እቲ ኣሻራ ይቕየር፤ ስለዚ እቲ ሪፖርት ከም ዘይተቐየረ ንምርግጋጽ የገልግል።"
      }
    }
  },
  community: {
    "demo": "ናይ ኣብነት ጽሑፋት ይርአዩ ኣለዉ፤ ኣገልጋሊ ማሕበረሰብ ገና ኣይተራኸበን።",
    "all": "ኩሉ",
    "topics": {
      "SUPPORT": "ደገፍ",
      "SAFETY_TIPS": "ምኽሪ ውሕስነት",
      "SCAM_ALERTS": "መጠንቀቕታ ምትላል",
      "QUESTIONS": "ሕቶታት"
    },
    "emptyTitle": "ኣብዚ ክሳብ ሕጂ ጽሑፍ የለን",
    "emptyText": "ጠቓሚ ነገር ብምክፋል ቀዳማይ ኩኑ።",
    "time": {
      "minutes": "ቅድሚ {n} ደቒቕ",
      "hours": "ቅድሚ {n} ሰዓት",
      "days": "ቅድሚ {n} መዓልቲ"
    },
    "post": {
      "warning": "እዚ ጽሑፍ ብዛዕባ ከቢድ ተመክሮ ይዛረብ።",
      "show": "ጽሑፍ ኣርኢ",
      "support": "ምሳኺ ኣለኹ",
      "replies": "መልስታት ({n})",
      "report": "ሪፖርት",
      "reportWhy": "ነዚ ጽሑፍ ስለምንታይ ሪፖርት ትገብሩ?",
      "reportSend": "ናብ ተቖጻጸርቲ ስደድ",
      "reported": "የቐንየልና። እቲ ጽሑፍ ንዓኹም ተሓቢኡ፤ ተቖጻጸርትና ክርእይዎ እዮም።",
      "replyLabel": "መልሲ ጽሓፉ",
      "replyPlaceholder": "ሕያዋይ መልሲ ጽሓፉ…",
      "replySend": "መልሲ ስደድ"
    },
    "reasons": {
      "HARASSMENT": "ምጽቃጥ ወይ ምንሻው",
      "PERSONAL_INFO": "ብሕታዊ ሓበሬታ ሰብ የካፍል",
      "SPAM": "ዘይድለ ወይ ምትላል",
      "HARMFUL": "ጎዳኢ ወይ ሓደገኛ",
      "OTHER": "ካልእ"
    },
    "form": {
      "title": "ምስ ማሕበረሰብ ኣካፍሉ",
      "topic": "ኣርእስቲ",
      "body": "ጽሑፍኩም",
      "placeholder": "ተመክሮ፣ ምኽሪ ኣካፍሉ ወይ ሕቶ ሕተቱ…",
      "warning": "እዚ ጽሑፍ ብዛዕባ ከቢድ ነገር ይዛረብ",
      "warningHint": "ካልኦት መጠንቀቕታ ክርእዩ እዮም፤ ከንብብዎ ድዩ ኣይኮነን ባዕሎም ይመርጹ።",
      "postingAs": "ብስም-ኣልቦ ከም {name} ትጽሕፉ ኣለኹም",
      "submit": "ለጥፍ",
      "posted": "ጽሑፍኩም ተኻፊሉ። ንኻልኦት ስለ ዝደገፍኩም የቐንየልና።",
      "errorShort": "በጃኹም ቁሩብ ወስኹ (እንተወሓደ 10 ፊደላት)።",
      "errorPhone": "በጃኹም ቁጽሪ ተሌፎን ኣውጽኡ። ብዛዕባ ቁጽሪ ንኻልኦት ንምጥንቃቕ ምክትታል ሕሳብ ተጠቐሙ።",
      "errorHandle": "ማንም ብግሁድ ከይጥቀስ በጃኹም @ስም ተጠቃሚ ኣውጽኡ። ብዛዕባ ሕሳብ ንኻልኦት ንምጥንቃቕ ምክትታል ሕሳብ ተጠቐሙ።",
      "useAccountWatch": "ምክትታል ሕሳብ ክፈት"
    },
    "identity": {
      "title": "ኣብዚ መንነትኩም ኣይፍለጥን",
      "text": "ካልኦት ዝርእዩ እዚ ሳጓ ጥራይ እዩ፤ ስምኩም፣ ተሌፎንኩም ወይ ሕሳብኩም ፈጺሞም ኣይርእዩን።",
      "change": "ሓድሽ ሳጓ ውሰድ"
    },
    "rules": {
      "title": "መምርሒታት ማሕበረሰብ",
      "kind": "ሕያዋይ ኩኑ። ኣብዚ ዘሎ ኩሉ ሰብ ገለ ነገር የሕልፍ ኣሎ።",
      "private": "ናይ ገዛእ ርእስኹም ወይ ናይ ካልእ ሰብ ብሕታዊ ሓበሬታ ኣይተካፍሉ።",
      "noNames": "ሰባት ብስም ኣይትጥቀሱ ወይ ኣይተሕፍሩ። ኣጠራጣሪ ሕሳባት ኣብ ምክትታል ሕሳብ ሪፖርት ግበሩ።",
      "help": "ጽሑፋት ይቁጻጸሩ። ኣብ ሓደጋ እንተሊኹም 991 (ፖሊስ) ደውሉ።"
    }
  },
  account: {
    "signin": {
      "title": "እቶ",
      "signupTitle": "ሕሳብ ፍጠሩ",
      "optional": "ሕሳብ ኣማራጺ እዩ። መብዛሕትኡ ክፍሊ SafeSignal ብዘይ ሕሳብ ይሰርሕ።",
      "username": "ስም ተጠቃሚ",
      "email": "ኢመይል (ኣማራጺ)",
      "emailHint": "ሕሳብኩም ንምምላስ ጥራይ ይጥቀመሉ።",
      "password": "ፓስዎርድ",
      "submit": "እቶ",
      "signupSubmit": "ሕሳብ ፍጠር",
      "toSignup": "ኣብ ክንዱ ሕሳብ ፍጠሩ",
      "toSignin": "ሕሳብ ኣለኒ",
      "errorUsername": "ስም ተጠቃሚ ኣእትዉ።",
      "errorEmail": "ቅኑዕ ኢመይል ኣእትዉ።",
      "errorPassword": "ንፓስዎርድኩም እንተወሓደ 8 ፊደላት ተጠቐሙ።",
      "errorWrong": "ስም ተጠቃሚ ወይ ፓስዎርድ ቅኑዕ ኣይኮነን።",
      "signedInTitle": "ሕሳብኩም",
      "signedInAs": "ከም {name} ኣቲኹም ኣለኹም",
      "demoUser": "ናይ ኣብነት ሕሳብ፦ ኣገልጋሊ ምእታው ገና ኣይተራኸበን።",
      "signOut": "ውጻእ"
    },
    "prefs": {
      "title": "ምርጫታት",
      "quickExit": "«ቅልጡፍ ምውጻእ» ዝወስደሉ",
      "quickExitHint": "ኣብ ስክሪንኩም ልሙድ ዝመስል ገጽ ምረጹ።",
      "exitOptions": {
        "weather": "ምድላይ ኩነታት ኣየር",
        "news": "ዜና ቢቢሲ ኣምሓርኛ",
        "recipes": "ኣሰራርሓ መግቢ ኢትዮጵያ"
      },
      "saved": "ተዓቂቡ።"
    },
    "privacy": {
      "title": "ምርጫታት ብሕትና",
      "intro": "SafeSignal ዝዕቅቦ ንስኹም ትውስኑ። ኣብ ዝኾነ ግዜ ክትቅይርዎ ትኽእሉ።",
      "shareIncidents": "ሪፖርታት ፍጻመይ ብነባሪ ኣብ ስም-ኣልቦ መጠንቀቕታ ከባቢ ኣካፍል",
      "shareIncidentsHint": "ንነፍሲ ወከፍ ሪፖርት ገና ክትመርጹ ትኽእሉ።",
      "blur": "ብዛዕባ ከቢድ ተመክሮ ዝዛረቡ ጽሑፋት ከንብቦም ክሳብ ዝመርጽ ሕባእ",
      "blurHint": "ንመጠንቀቕታ ዝተገብረሎም ጽሑፋት ማሕበረሰብ ይሰርሕ።",
      "autoDelete": "ዝተዓቀቡ ሪፖርታተይ ብኣውቶማቲክ ደምስስ",
      "autoDeleteHint": "ንሪፖርት መረጋገጺ ንዝዓቘብኩምዎም ፍጻመታት ይሰርሕ።",
      "afterDays": "ድሕሪ {n} መዓልታት",
      "never": "ክሳብ ዝድምስሶም ዓቅብ",
      "promiseTitle": "ቃል ኪዳን ብሕትና",
      "promise": {
        "noSell": "ሓበሬታኹም ፈጺምና ኣይንሸጥን ወይ ኣየካፍልን።",
        "minimum": "ንእንኣክቦ ሓደ ኣገልግሎት ንክሰርሕ ዘድልዮ ጥራይ እዩ።",
        "device": "ምርመራ መልእኽቲ ኣብ መሳርሒኹም ይሰርሕ፤ ኣይዕቀብን።",
        "anonymous": "ጽሑፋት ማሕበረሰብን ሪፖርታትን ስም-ኣልቦ እዮም።",
        "delete": "ኣብ ዝኾነ ግዜ ኩሉ ንሓዋሩ ክትድምስሱ ትኽእሉ።"
      }
    },
    "delete": {
      "title": "ኩሉ ሓበሬታይ ደምስስ",
      "text": "እዚ SafeSignal ንዓኹም ዝዓቀቦ ኩሉ ንሓዋሩ ይድምስስ፦",
      "items": {
        "reports": "ሪፖርታት ፍጻመን መረጋገጽታትን",
        "contacts": "እትኣምንዎም ሰባት፣ ፒናትን ምርግጋጻትን",
        "community": "ሳጓኹም ኣብ ማሕበረሰብ",
        "settings": "ሕሳብኩምን ቅጥዕታትኩምን"
      },
      "warning": "እዚ ክምለስ ኣይክእልን። ኣብ ስም-ኣልቦ ድምር ዝተቖጸሩ ሪፖርታት ተቖጺሮም ይጸንሑ፤ ግን ምሳኹም ዘራኽቦም የለን።",
      "word": "ደምስስ",
      "confirm": "ንምርግጋጽ {word} ጽሓፉ",
      "errorWord": "ንምርግጋጽ {word} ጽሓፉ።",
      "submit": "ኩሉ ንሓዋሩ ደምስስ",
      "doneTitle": "ኩሉ ሓበሬታኹም ተደምሲሱ።",
      "doneText": "SafeSignal ኣብዚ መሳርሒ ይኹን ኣብ ሕሳብኩም ዝኾነ ሓበሬታኹም የብሉን።"
    }
  },
  placeholder: {
    text: "እዚ ገጽ ብጉጅለ {module} ይስራሕ ኣሎ።",
  },
  footer: {
    privacy: "SafeSignal ብዘይ ፍቓድኩም ሓበሬታኹም ንማንም ኣየካፍልን።",
    rights: "ብጉጅለ SafeSignal ንሃካቶን ዝተሰርሐ።",
  },
  notFound: {
    title: "እቲ ገጽ ኣይተረኽበን",
    text: "እትደልይዎ ገጽ የለን።",
    back: "ናብ መእተዊ ኪዱ",
  },
};

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
  { code: "ti", label: "ትግርኛ" },
];

export const DEFAULT_LANGUAGE = "en";

function deepMerge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (value && typeof value === "object" && !Array.isArray(value) && target[key] && typeof target[key] === "object") {
      deepMerge(target[key], value);
    } else {
      target[key] = value;
    }
  }
  return target;
}

deepMerge(en, extraEn);
deepMerge(am, extraAm);
deepMerge(ti, extraTi);
deepMerge(om, extraOm);
// Offline, USSD, leave-no-trace, end-to-end encryption and impact page text
deepMerge(en, moreEn);
deepMerge(am, moreAm);
deepMerge(om, moreOm);
deepMerge(ti, moreTi);

export const translations = { en, am, om, ti };
