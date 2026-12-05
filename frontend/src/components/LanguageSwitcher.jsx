import { Languages } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";

export default function LanguageSwitcher() {
  const { language, setLanguage, languages, t } = useLanguage();

  return (
    <label className="language-switcher">
      <Languages size={16} aria-hidden="true" />
      <span className="visually-hidden">{t("lang.label")}</span>
      <select value={language} onChange={(event) => setLanguage(event.target.value)}>
        {languages.map((option) => (
          <option key={option.code} value={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
