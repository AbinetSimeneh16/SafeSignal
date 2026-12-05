import { useEffect, useState } from "react";
import { Cloud, CloudSun, Droplets, Search, Sun, Wind } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";
import { clearAllLocalData, getQuickExitUrl } from "../../services/settings";
import { applyDocumentDisguise, isLocked, onDisguiseChange, tryUnlock } from "./disguise";

const FORECAST = [
  { icon: Sun, high: 24, low: 12 },
  { icon: CloudSun, high: 23, low: 13 },
  { icon: Cloud, high: 21, low: 12 },
  { icon: CloudSun, high: 22, low: 11 },
  { icon: Sun, high: 25, low: 12 },
];

/** A plain-looking weather page. Typing the PIN in the search box and pressing Enter unlocks SafeSignal. */
function WeatherCover() {
  const { t, tr } = useLanguage();
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  const days = tr("disguise.cover.days") || [];

  async function handleSubmit(event) {
    event.preventDefault();
    const result = await tryUnlock(query.trim());
    setQuery("");
    if (result === "wipe") {
      // Emergency wipe PIN: erase everything on this device, then leave to an ordinary page.
      const exitUrl = getQuickExitUrl();
      clearAllLocalData();
      window.location.replace(exitUrl);
      return;
    }
    if (!result) setMessage(t("disguise.cover.notFound"));
  }

  return (
    <div className="weather-cover">
      <div className="weather-card">
        <form onSubmit={handleSubmit} className="weather-search" role="search">
          <Search size={18} aria-hidden="true" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setMessage("");
            }}
            placeholder={t("disguise.cover.search")}
            aria-label={t("disguise.cover.search")}
            autoComplete="off"
            inputMode="search"
          />
        </form>
        {message && <p className="weather-message">{message}</p>}
        <p className="weather-city">Addis Ababa</p>
        <p className="weather-today">{t("disguise.cover.today")}</p>
        <div className="weather-now">
          <CloudSun size={64} aria-hidden="true" />
          <span className="weather-temp">22°</span>
        </div>
        <div className="weather-details">
          <span><Sun size={16} aria-hidden="true" /> {t("disguise.cover.feelsLike")} 21°</span>
          <span><Droplets size={16} aria-hidden="true" /> {t("disguise.cover.humidity")} 48%</span>
          <span><Wind size={16} aria-hidden="true" /> {t("disguise.cover.wind")} 9 km/h</span>
        </div>
        <p className="weather-forecast-title">{t("disguise.cover.forecast")}</p>
        <ul className="weather-forecast">
          {FORECAST.map(({ icon: Icon, high, low }, index) => (
            <li key={days[index] || index}>
              <span>{days[index]}</span>
              <Icon size={22} aria-hidden="true" />
              <span>{high}° / {low}°</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Shows the weather cover instead of the app while disguise mode is locked. */
export default function DisguiseGate({ children }) {
  const [locked, setLocked] = useState(isLocked);

  useEffect(() => {
    applyDocumentDisguise();
    return onDisguiseChange(() => {
      setLocked(isLocked());
      applyDocumentDisguise();
    });
  }, []);

  return locked ? <WeatherCover /> : children;
}
