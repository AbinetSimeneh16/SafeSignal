import {
  BookOpenCheck,
  Building2,
  FileSignature,
  FileWarning,
  Flag,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  LifeBuoy,
  Lock,
  Radar,
  Scale,
} from "lucide-react";

/** Guide slugs grouped for the hub. Text lives in i18n under guides.items.<slug>. */
export const GUIDE_GROUPS = [
  { key: "urgent", guides: ["blackmail", "report-platforms"] },
  { key: "protect", guides: ["tracking", "lockdown", "passwords"] },
  { key: "evidence", guides: ["document", "legal"] },
  { key: "support", guides: ["emotional", "help-directory", "responder-toolkit"] },
  { key: "tools", guides: ["takedown-letter", "school-letter"] },
];

export const GUIDE_ICONS = {
  blackmail: FileWarning,
  "report-platforms": Flag,
  tracking: Radar,
  lockdown: Lock,
  passwords: KeyRound,
  document: BookOpenCheck,
  legal: Scale,
  emotional: HeartHandshake,
  "help-directory": LifeBuoy,
  "responder-toolkit": Building2,
  "takedown-letter": FileSignature,
  "school-letter": GraduationCap,
};

/** Guides shown as checklists (progress is remembered on this device). */
export const CHECKLIST_GUIDES = new Set(["tracking", "lockdown", "passwords"]);

export const ALL_GUIDES = GUIDE_GROUPS.flatMap((group) => group.guides);
