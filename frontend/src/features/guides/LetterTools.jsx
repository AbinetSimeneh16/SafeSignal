import { useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { buildSchoolLetter, buildTakedownLetter } from "./letters";
import LetterOutput from "./LetterOutput";

const LETTER_LANGUAGES = [
  { code: "am", label: "አማርኛ" },
  { code: "om", label: "Afaan Oromoo" },
  { code: "en", label: "English" },
];

function LanguagePicker({ value, onChange }) {
  const { t } = useLanguage();
  return (
    <div className="field">
      <span className="field-label" id="letter-lang">{t("guides.letter.language")}</span>
      <div className="option-chips" role="radiogroup" aria-labelledby="letter-lang">
        {LETTER_LANGUAGES.map((option) => (
          <label key={option.code} className={value === option.code ? "option-chip selected" : "option-chip"}>
            <input type="radio" name="letter-language" checked={value === option.code} onChange={() => onChange(option.code)} />
            {option.label}
          </label>
        ))}
      </div>
    </div>
  );
}

export function TakedownLetterTool() {
  const { t, language } = useLanguage();
  const [form, setForm] = useState({
    language: ["en", "om"].includes(language) ? language : "am",
    type: "telegram",
    link: "",
    platform: "",
    contentType: "photo",
    firstSeen: "",
    name: "",
  });
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const letter = buildTakedownLetter(form);

  return (
    <div className="stack">
      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <LanguagePicker value={form.language} onChange={(value) => setForm((current) => ({ ...current, language: value }))} />
        <div className="grid grid-2 tight">
          <div className="field">
            <label className="field-label" htmlFor="letter-type">{t("guides.letter.type")}</label>
            <select id="letter-type" className="select" value={form.type} onChange={update("type")}>
              {["telegram", "platform", "admin"].map((type) => (
                <option key={type} value={type}>{t(`guides.letter.types.${type}`)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="letter-content">{t("guides.letter.contentType")}</label>
            <select id="letter-content" className="select" value={form.contentType} onChange={update("contentType")}>
              {["photo", "video", "fake", "threat", "personal"].map((type) => (
                <option key={type} value={type}>{t(`guides.letter.contentTypes.${type}`)}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="letter-link">{t("guides.letter.link")}</label>
            <input id="letter-link" className="input" value={form.link} onChange={update("link")} placeholder="https://t.me/…" inputMode="url" />
            {!form.link && <span className="field-hint">{t("guides.letter.linkRequired")}</span>}
          </div>
          {form.type === "platform" && (
            <div className="field">
              <label className="field-label" htmlFor="letter-platform">{t("guides.letter.platform")}</label>
              <input id="letter-platform" className="input" value={form.platform} onChange={update("platform")} placeholder="Facebook" />
            </div>
          )}
          <div className="field">
            <label className="field-label" htmlFor="letter-date">{t("guides.letter.firstSeen")}</label>
            <input id="letter-date" type="date" className="input" value={form.firstSeen} onChange={update("firstSeen")} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="letter-name">{t("guides.letter.name")}</label>
            <input id="letter-name" className="input" value={form.name} onChange={update("name")} autoComplete="off" />
            <span className="field-hint">{t("guides.letter.nameHint")}</span>
          </div>
        </div>
      </form>
      <LetterOutput
        letter={letter}
        fileName="SafeSignal-takedown-request.txt"
        emailTo={form.type === "telegram" ? "abuse@telegram.org" : null}
      />
    </div>
  );
}

export function SchoolLetterTool() {
  const { t, language } = useLanguage();
  const [form, setForm] = useState({
    language: ["en", "om"].includes(language) ? language : "am",
    institution: "",
    office: "",
    what: "",
    name: "",
    requests: { investigate: true, extension: false, exam: false, confidential: true, counselling: false },
  });
  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggle = (key) => () =>
    setForm((current) => ({ ...current, requests: { ...current.requests, [key]: !current.requests[key] } }));
  const letter = buildSchoolLetter(form);

  return (
    <div className="stack">
      <form className="card" onSubmit={(event) => event.preventDefault()}>
        <LanguagePicker value={form.language} onChange={(value) => setForm((current) => ({ ...current, language: value }))} />
        <div className="grid grid-2 tight">
          <div className="field">
            <label className="field-label" htmlFor="school-name">{t("guides.letter.school.institution")}</label>
            <input id="school-name" className="input" value={form.institution} onChange={update("institution")} placeholder="Addis Ababa University" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="school-office">{t("guides.letter.school.office")}</label>
            <input id="school-office" className="input" value={form.office} onChange={update("office")} />
          </div>
        </div>
        <div className="field">
          <label className="field-label" htmlFor="school-what">{t("guides.letter.school.what")}</label>
          <textarea id="school-what" className="textarea textarea-sm" value={form.what} onChange={update("what")} maxLength={600} />
        </div>
        <fieldset className="plain-fieldset field">
          <legend className="field-label">{t("guides.letter.school.requests")}</legend>
          {Object.keys(form.requests).map((key) => (
            <label key={key} className="checkbox">
              <input type="checkbox" checked={form.requests[key]} onChange={toggle(key)} />
              <span>{t(`guides.letter.school.requestOptions.${key}`)}</span>
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label className="field-label" htmlFor="school-person">{t("guides.letter.name")}</label>
          <input id="school-person" className="input" value={form.name} onChange={update("name")} autoComplete="off" />
        </div>
      </form>
      <LetterOutput letter={letter} fileName="SafeSignal-school-letter.txt" />
    </div>
  );
}
