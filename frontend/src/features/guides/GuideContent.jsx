import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useLanguage } from "../../i18n/LanguageContext";

const PROGRESS_KEY = "safesignal_guide_progress";

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
  } catch {
    return {};
  }
}

/** Renders a guide's sections. As a checklist, steps can be ticked off and progress is remembered. */
export default function GuideContent({ slug, checklist = false }) {
  const { t, tr } = useLanguage();
  const sections = tr(`guides.items.${slug}.sections`) || [];
  const [done, setDone] = useState(() => readProgress()[slug] || []);

  useEffect(() => {
    if (!checklist) return;
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({ ...readProgress(), [slug]: done }));
    } catch {
      // ignore
    }
  }, [checklist, done, slug]);

  const total = sections.reduce((sum, section) => sum + section.steps.length, 0);

  function toggle(id) {
    setDone((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <div className="stack">
      {checklist && (
        <div className="checklist-progress" role="status">
          <span>{t("guides.progress", { done: done.length, total })}</span>
          <span className="meter" aria-hidden="true">
            <span className="meter-fill meter-low" style={{ width: `${total ? (done.length / total) * 100 : 0}%` }} />
          </span>
        </div>
      )}
      {sections.map((section, sectionIndex) => (
        <section key={section.heading} className="card guide-section">
          <h2>{section.heading}</h2>
          {checklist ? (
            <ul className="checklist">
              {section.steps.map((step, stepIndex) => {
                const id = `${sectionIndex}.${stepIndex}`;
                const checked = done.includes(id);
                return (
                  <li key={id}>
                    <label className={checked ? "checklist-item checked" : "checklist-item"}>
                      <input type="checkbox" checked={checked} onChange={() => toggle(id)} className="visually-hidden" />
                      {checked ? <CheckCircle2 size={22} aria-hidden="true" /> : <Circle size={22} aria-hidden="true" />}
                      <span>{step}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ol className="guide-steps">
              {section.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          )}
        </section>
      ))}
    </div>
  );
}
