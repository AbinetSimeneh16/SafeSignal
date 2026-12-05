import { useState } from "react";
import { Copy, Download, Mail } from "lucide-react";
import { useT } from "../../i18n/LanguageContext";

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

function download(text, fileName) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Shows a generated letter with copy / download (and optionally "open email") buttons. */
export default function LetterOutput({ letter, fileName, emailTo }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const fullText = `${letter.subject}\n\n${letter.body}`;

  return (
    <section className="card letter-card" aria-live="polite">
      <h2>{t("guides.letter.preview")}</h2>
      <p className="letter-subject">{letter.subject}</p>
      <pre className="letter-body">{letter.body}</pre>
      <div className="row">
        <button
          type="button"
          className="btn btn-primary"
          onClick={async () => {
            setCopied(await copyText(fullText));
            setTimeout(() => setCopied(false), 2500);
          }}
        >
          <Copy size={18} aria-hidden="true" />
          {copied ? t("guides.letter.copied") : t("guides.letter.copy")}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => download(fullText, fileName)}>
          <Download size={18} aria-hidden="true" />
          {t("guides.letter.download")}
        </button>
        {emailTo && (
          <a
            className="btn btn-secondary"
            href={`mailto:${emailTo}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(letter.body)}`}
          >
            <Mail size={18} aria-hidden="true" />
            {t("guides.letter.emailTelegram")}
          </a>
        )}
      </div>
    </section>
  );
}
